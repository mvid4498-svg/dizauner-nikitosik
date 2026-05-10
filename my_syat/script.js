document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. GSAP INITIALIZATION (Мгновенный запуск) ---
    gsap.registerPlugin(ScrollTrigger);

    // Мгновенный запуск анимаций Hero (без экрана загрузки)
    setTimeout(() => {
        initHeroAnimations();
    }, 100);

    // --- 2. LENIS SMOOTH SCROLL ---
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=>{ lenis.raf(time * 1000) });
    gsap.ticker.lagSmoothing(0, 0);


    // --- 3. BIOTECH CANVAS BACKGROUND (И расчет глобального фонарика) ---
    const canvas = document.getElementById('premium-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let mouse = { x: window.innerWidth/2, y: window.innerHeight/2, currentX: window.innerWidth/2, currentY: window.innerHeight/2 };
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;

        // Фонарик: передаем координаты во ВСЕ карточки на странице
        document.querySelectorAll('.premium-card').forEach(card => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });

    function initCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        particles = [];
        const particleCount = window.innerWidth < 768 ? 40 : 100;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                baseX: Math.random() * width,
                baseY: Math.random() * height,
                size: Math.random() * 2 + 0.5,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5
            });
        }
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, width, height);
        
        mouse.currentX += (mouse.x - mouse.currentX) * 0.05;
        mouse.currentY += (mouse.y - mouse.currentY) * 0.05;

        const glow = document.getElementById('mouse-glow');
        glow.style.transform = `translate(${mouse.currentX}px, ${mouse.currentY}px)`;

        particles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;

            if(p.x < 0 || p.x > width) p.vx *= -1;
            if(p.y < 0 || p.y > height) p.vy *= -1;

            let dx = mouse.currentX - p.x;
            let dy = mouse.currentY - p.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 200) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let force = (200 - distance) / 200;
                p.x -= forceDirectionX * force * 3;
                p.y -= forceDirectionY * force * 3;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(99, 102, 241, 0.4)';
            ctx.fill();

            for (let j = index + 1; j < particles.length; j++) {
                let p2 = particles[j];
                let dx2 = p.x - p2.x;
                let dy2 = p.y - p2.y;
                let dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

                if (dist2 < 120) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 - dist2/120 * 0.15})`;
                    ctx.stroke();
                }
            }
        });
        requestAnimationFrame(animateCanvas);
    }
    window.addEventListener('resize', initCanvas);
    initCanvas();
    animateCanvas();


    // --- 4. SCROLL ANIMATIONS ---
    function initHeroAnimations() {
        gsap.fromTo('.gs-reveal', 
            { y: 50, opacity: 0, filter: 'blur(10px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.5, stagger: 0.15, ease: "power4.out" }
        );

        gsap.to('.hero-content', {
            y: 200, opacity: 0, filter: 'blur(20px)',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
        });
    }

    const blurReveals = document.querySelectorAll('.gs-blur-reveal');
    blurReveals.forEach(el => {
        gsap.fromTo(el,
            { opacity: 0, y: 80, filter: 'blur(15px)' },
            {
                opacity: 1, y: 0, filter: 'blur(0px)',
                duration: 1.5, ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" }
            }
        );
    });

    gsap.to('.parallax-img', {
        yPercent: 20,
        ease: "none",
        scrollTrigger: { trigger: '.parallax-wrap', start: "top bottom", end: "bottom top", scrub: true }
    });

    window.addEventListener('scroll', () => {
        const nav = document.getElementById('navbar');
        if(window.scrollY > 50) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
    });


    // --- 5. LERP MAGNETIC BUTTONS & PREMIUM 3D CARDS ---
    const lerp = (current, target, factor) => current * (1 - factor) + target * factor;

    document.querySelectorAll('.magnetic-btn').forEach(btn => {
        let bounds;
        let x = 0, y = 0, currentX = 0, currentY = 0;
        let isHovered = false;

        btn.addEventListener('mouseenter', () => { bounds = btn.getBoundingClientRect(); isHovered = true; });
        
        btn.addEventListener('mousemove', (e) => {
            const centerX = bounds.left + bounds.width / 2;
            const centerY = bounds.top + bounds.height / 2;
            x = (e.clientX - centerX) * 0.4;
            y = (e.clientY - centerY) * 0.4;
        });

        btn.addEventListener('mouseleave', () => { isHovered = false; x = 0; y = 0; });

        const animateBtn = () => {
            currentX = lerp(currentX, x, 0.1);
            currentY = lerp(currentY, y, 0.1);
            const text = btn.querySelector('.btn-text');
            
            btn.style.transform = `translate(${currentX}px, ${currentY}px) scale(${isHovered ? 1.05 : 1})`; 
            if(text) text.style.transform = `translate(${currentX * 0.5}px, ${currentY * 0.5}px)`;
            
            requestAnimationFrame(animateBtn);
        };
        animateBtn();
    });

    document.querySelectorAll('.premium-card').forEach(card => {
        let bounds;
        let targetRotX = 0, targetRotY = 0;
        let currentRotX = 0, currentRotY = 0;
        let isHovered = false;

        card.addEventListener('mouseenter', () => { bounds = card.getBoundingClientRect(); isHovered = true; });
        
        card.addEventListener('mousemove', (e) => {
            const x = (e.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
            const y = (e.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2);
            
            targetRotY = x * 8; 
            targetRotX = y * -8;
        });

        card.addEventListener('mouseleave', () => {
            isHovered = false;
            targetRotX = 0; targetRotY = 0;
        });

        const animateCard = () => {
            currentRotX = lerp(currentRotX, targetRotX, 0.08);
            currentRotY = lerp(currentRotY, targetRotY, 0.08);
            
            if(Math.abs(currentRotX) > 0.01 || Math.abs(currentRotY) > 0.01 || isHovered) {
                card.style.transform = `perspective(1000px) rotateX(${currentRotX}deg) rotateY(${currentRotY}deg)`;
            }
            requestAnimationFrame(animateCard);
        };
        animateCard();
    });

    // --- 6. КИНЕМАТОГРАФИЧНОЕ МОДАЛЬНОЕ ОКНО С ОПИСАНИЯМИ (GSAP) ---
    const portfolioData = {
        sport: {
            desc: "Агрессивный, мощный и сочный дизайн. Делаем акцент на составе, БЖУ и вкусовых качествах продукта, чтобы моментально пробить баннерную слепоту атлетов и донести ценность.",
            images: [ "2.jpg", "3.jpg" ]
        },
        clothes: {
            desc: "Стильный минимализм и fashion-эстетика. Передаем фактуру ткани, особенности кроя и премиальность бренда с помощью чистых линий и глянцевой журнальной верстки.",
            images: [ "4.jpg", "5.jpg" ]
        },
        electronics: {
            desc: "Высокотехнологичный дизайн с понятной инфографикой. Раскрываем сложные технические параметры гаджетов через футуристичные и убедительные визуальные образы.",
            images: [ "6.jpg", "7.jpg" ]
        },
        cosmetics: {
            desc: "Утонченность, красота и доверие. Подчеркиваем натуральные составы, текстуру средств и ожидаемый эффект для кожи, используя нежные оттенки и премиальную композицию.",
            images: [ "8.jpg", "9.jpg", "10.jpg" ]
        }
    };

    const modal = document.getElementById('portfolio-modal');
    const modalGallery = document.getElementById('modal-gallery');
    const modalDesc = document.getElementById('modal-description');
    
    document.querySelectorAll('.portfolio-item').forEach(item => {
        item.addEventListener('click', () => {
            const category = item.getAttribute('data-portfolio');
            const data = portfolioData[category];
            
            document.getElementById('modal-title').innerText = item.querySelector('span').innerText;
            modalDesc.innerText = data ? data.desc : "";
            modalGallery.innerHTML = ''; 
            
            if(data && data.images) {
                data.images.forEach(src => {
                    const img = document.createElement('img'); 
                    img.src = src;
                    img.classList.add('modal-img-anim'); 
                    modalGallery.appendChild(img);
                });
            }
            
            modal.style.display = 'flex';
            lenis.stop(); 
            
            const tl = gsap.timeline();
            tl.fromTo(modal, 
                { opacity: 0, backdropFilter: 'blur(0px)' }, 
                { opacity: 1, backdropFilter: 'blur(20px)', duration: 0.4, ease: "power2.out" }
            )
            .fromTo('.modal-content', 
                { y: 80, scale: 0.9, opacity: 0 }, 
                { y: 0, scale: 1, opacity: 1, duration: 0.7, ease: "expo.out" }, 
                "-=0.2" 
            )
            .fromTo(modalDesc, 
                { y: 20, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, 
                "-=0.5"
            )
            .fromTo('.modal-img-anim', 
                { y: 50, opacity: 0, scale: 0.95 }, 
                { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 
                "-=0.4" 
            );
        });
    });

    const closeModal = () => {
        gsap.timeline({ onComplete: () => { modal.style.display = 'none'; lenis.start(); } })
            .to('.modal-img-anim', { y: 20, opacity: 0, duration: 0.3, stagger: 0.05, ease: "power2.in" })
            .to(modalDesc, { opacity: 0, duration: 0.2, ease: "power2.in" }, "-=0.2")
            .to('.modal-content', { y: 40, scale: 0.95, opacity: 0, duration: 0.4, ease: "power2.in" }, "-=0.2")
            .to(modal, { opacity: 0, backdropFilter: 'blur(0px)', duration: 0.4, ease: "power2.inOut" }, "-=0.3");
    };

    document.querySelector('.close-modal').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    // --- 7. FORMSPREE ---
    const form = document.getElementById("my-form");
    if (form) {
        form.addEventListener("submit", async function(e) {
            e.preventDefault();
            const status = document.getElementById("my-form-status");
            try {
                const response = await fetch(e.target.action, { method: form.method, body: new FormData(e.target), headers: { 'Accept': 'application/json' } });
                if (response.ok) { status.innerHTML = "Сигнал принят. Мы свяжемся с вами."; status.style.color = "#14B8A6"; form.reset(); }
            } catch (error) { status.innerHTML = "Сбой передачи. Попробуйте снова."; status.style.color = "#ef4444"; }
            status.style.display = "block"; setTimeout(() => status.style.display = "none", 5000);
        });
    }
});