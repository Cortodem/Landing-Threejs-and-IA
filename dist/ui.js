const DEPARTMENT_IDS = ['clases', 'personal', 'jefes', 'premios'];
const FORUM_URL = 'https://harrypotterhead.com/foro';
const infoElement = document.querySelector('.info');
const particleCanvas = document.getElementById('particles-canvas');

let clasesPageIndex = 0;
let clasesPageCount = 1;
let clasesCarousel = null;
let clasesDots = null;
let particleCtx = null;
let particles = [];
let particleAnimId = null;
let loadErrorReported = false;

const renderedDepartments = new Set();

function createElement(tagName, className) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    return element;
}

function createTextElement(tagName, text, className) {
    const element = createElement(tagName, className);
    element.textContent = text == null ? '' : String(text);
    return element;
}

function normalizeHttpUrl(value) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error('Se esperaba una URL no vacía en secciones.json.');
    }

    const url = new URL(value, document.baseURI);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Las URLs de secciones.json deben usar HTTP o HTTPS.');
    }
    return url.href;
}

function createImage(src, alt) {
    const image = createElement('img');
    image.src = normalizeHttpUrl(src);
    image.alt = alt;
    return image;
}

function createExternalLink(href, text, title) {
    const link = createTextElement('a', text);
    link.href = normalizeHttpUrl(href);
    link.title = title;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

function createProfileLink(user, name) {
    return createExternalLink(
        `${FORUM_URL}/index.php?action=profile;u=${encodeURIComponent(user)}`,
        name,
        'Perfil'
    );
}

function createMessageLink(user) {
    return createExternalLink(
        `${FORUM_URL}/index.php?action=pm;sa=send;u=${encodeURIComponent(user)}`,
        'Enviar mensaje',
        'Enviar mensaje'
    );
}

function createPanel(title) {
    const panel = createElement('section', 'section-prof');
    const content = createElement('div');
    const heading = createElement('div');
    heading.append(createTextElement('span', title));
    content.append(heading);
    panel.append(content);
    return { panel, content };
}

function createClassCard(clase) {
    const wrapper = createElement('div');
    const card = createElement('article', 'card');
    const imageFrame = createElement('div');
    const imageInnerFrame = createElement('div');
    imageInnerFrame.append(createImage(clase.img, clase.nombre));
    imageFrame.append(imageInnerFrame);

    const heading = createElement('h2');
    heading.append(createTextElement('span', clase.nombre));

    const subject = createElement('strong');
    subject.append(document.createTextNode(clase.asignatura));
    subject.append(createImage(clase.img, clase.asignatura));
    heading.append(subject);

    const iconLink = createElement('a');
    iconLink.append(createElement('i'));

    const details = createElement('div');
    details.append(createTextElement('h4', clase.clase));
    details.append(createExternalLink(clase.claseLink, 'Ir a clase', 'Ir a clase'));

    card.append(imageFrame, heading, iconLink, details);
    wrapper.append(card);
    return wrapper;
}

function createClassesDepartment(classes) {
    const wrapper = createElement('section');
    const { panel, content } = createPanel('CLASES');
    const listSection = createElement('section');
    const carousel = createElement('div', 'profesores');

    classes.forEach(clase => carousel.append(createClassCard(clase)));

    const controls = createElement('div', 'flex');
    const previous = createElement('div', 'slider prev');
    previous.id = 'prevC';
    previous.setAttribute('aria-label', 'Anterior');
    previous.textContent = '‹';

    const dots = createElement('div', 'dots');
    dots.id = 'dotsC';

    const next = createElement('div', 'slider next');
    next.id = 'nextC';
    next.setAttribute('aria-label', 'Siguiente');
    next.textContent = '›';

    controls.append(previous, dots, next);
    listSection.append(carousel);
    content.append(listSection, controls);
    wrapper.append(panel);
    return wrapper;
}

function createPersonalCard(personal) {
    const wrapper = createElement('div');
    const card = createElement('article', 'card');
    const heading = createElement('h2');
    heading.append(
        createTextElement('span', personal.cargo),
        createProfileLink(personal.user, personal.nombre)
    );

    card.append(
        createImage(personal.img, personal.nombre),
        heading,
        createMessageLink(personal.user)
    );
    wrapper.append(card);
    return wrapper;
}

function createPersonalDepartment(people) {
    const { panel, content } = createPanel('PERSONAL');
    const listSection = createElement('section');
    const grid = createElement('div', 'personal');

    people.forEach(personal => grid.append(createPersonalCard(personal)));

    listSection.append(grid);
    content.append(listSection);
    return panel;
}

function setHouseCardBackground(card, imageUrl) {
    card.style.backgroundImage =
        `linear-gradient(rgba(20, 22, 26, 0.68), rgba(14, 15, 18, 0.88)), url('${normalizeHttpUrl(imageUrl)}')`;
    card.style.backgroundSize = 'cover';
    card.style.backgroundPosition = 'center';
}

function createHouseCard(person) {
    const card = createElement('article', 'card jefe-card');
    setHouseCardBackground(card, person.imgCasa);

    const heading = createElement('h2');
    heading.append(
        createTextElement('span', person.casa),
        createProfileLink(person.user, person.nombre)
    );

    card.append(
        createImage(person.imgUser, `Casa ${person.nombre}`),
        heading,
        createMessageLink(person.user)
    );
    return card;
}

function createHouseDepartment(people, title, gridClass) {
    const { panel, content } = createPanel(title);
    const listSection = createElement('section', gridClass);

    people.forEach(person => listSection.append(createHouseCard(person)));

    content.append(listSection);
    return panel;
}

function createAwardDepartment(awards) {
    return createHouseDepartment(awards, 'PREMIOS ANUALES', 'premios-grid');
}

const departmentRenderers = {
    clases: createClassesDepartment,
    personal: createPersonalDepartment,
    jefes: people => createHouseDepartment(people, 'JEFES DE CASA', 'jefes-grid'),
    premios: createAwardDepartment
};

function updateClasesDots() {
    if (!clasesDots) return;
    clasesDots.querySelectorAll('.dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === clasesPageIndex);
    });
}

function scrollClasesPage(page) {
    if (!clasesCarousel) return;
    clasesCarousel.scrollTo({
        left: page * clasesCarousel.clientWidth,
        behavior: 'smooth'
    });
    updateClasesDots();
}

function initializeClasesCarousel() {
    clasesCarousel = document.querySelector('#clases .profesores');
    clasesDots = document.getElementById('dotsC');
    if (!clasesCarousel || !clasesDots) return;

    clasesPageCount = Math.max(1, Math.ceil(clasesCarousel.children.length / 3));
    for (let page = 0; page < clasesPageCount; page += 1) {
        const dot = createElement('button', 'dot');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Página ${page + 1}`);
        dot.addEventListener('click', () => {
            clasesPageIndex = page;
            scrollClasesPage(page);
        });
        clasesDots.append(dot);
    }

    document.getElementById('prevC').addEventListener('click', () => {
        clasesPageIndex = Math.max(0, clasesPageIndex - 1);
        scrollClasesPage(clasesPageIndex);
    });
    document.getElementById('nextC').addEventListener('click', () => {
        clasesPageIndex = Math.min(clasesPageCount - 1, clasesPageIndex + 1);
        scrollClasesPage(clasesPageIndex);
    });

    updateClasesDots();
}

function renderDepartment(id, data) {
    if (renderedDepartments.has(id)) return;

    const container = document.getElementById(id);
    const renderer = departmentRenderers[id];
    if (!container || !renderer) return;

    container.replaceChildren(renderer(data[id]));
    renderedDepartments.add(id);
    if (id === 'clases') initializeClasesCarousel();
}

function openDepartment(id, data) {
    renderDepartment(id, data);
    const department = document.getElementById(id);
    if (!department || !infoElement) return;

    department.classList.remove('hidden');
    department.classList.add('open');
    infoElement.classList.remove('close');
}

function closeInfo() {
    if (!infoElement) return;

    infoElement.classList.add('close');
    const openDepartmentElement = document.querySelector('.open');
    if (openDepartmentElement) {
        openDepartmentElement.classList.replace('open', 'hidden');
    }
    stopParticles();
}

function scrollToDepartment(id) {
    const phases = {
        clases: 0,
        jefes: 0.25,
        personal: 0.5,
        premios: 0.75
    };
    const targetPhase = phases[id];
    if (targetPhase === undefined) return;

    const totalTurns = 40;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;

    const scrollPosition = window.scrollY || window.pageYOffset || 0;
    const currentTurn = (scrollPosition / maxScroll) * totalTurns;
    const currentPhase = ((currentTurn % 1) + 1) % 1;
    let phaseDelta = targetPhase - currentPhase;

    if (phaseDelta > 0.5) {
        phaseDelta -= 1;
    } else if (phaseDelta < -0.5) {
        phaseDelta += 1;
    }

    const targetTurn = currentTurn + phaseDelta;
    const targetProgress = Math.max(0, Math.min(1, targetTurn / totalTurns));
    window.scrollTo({
        top: targetProgress * maxScroll,
        behavior: 'smooth'
    });
}

function initParticles() {
    if (!particleCanvas) return;
    particleCtx = particleCanvas.getContext('2d');
    resizeParticles();

    const bounds = particleCanvas.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    particles = [];
    for (let index = 0; index < 80; index += 1) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.6,
            vy: Math.random() * 0.6 + 0.2,
            radius: Math.random() * 2 + 0.6,
            alpha: Math.random() * 0.6 + 0.15
        });
    }
}

function resizeParticles() {
    if (!particleCanvas) return;
    const ratio = window.devicePixelRatio || 1;
    particleCanvas.width = Math.max(1, Math.floor(particleCanvas.clientWidth * ratio));
    particleCanvas.height = Math.max(1, Math.floor(particleCanvas.clientHeight * ratio));
    if (particleCtx) particleCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function animateParticles() {
    if (!particleCtx) return;

    const width = particleCanvas.clientWidth;
    const height = particleCanvas.clientHeight;
    particleCtx.clearRect(0, 0, width, height);
    for (const particle of particles) {
        particle.x += particle.vx;
        particle.y -= particle.vy;
        if (particle.y < -20) {
            particle.y = height + 20;
            particle.x = Math.random() * width;
        }
        if (particle.x < -30) particle.x = width + 30;
        if (particle.x > width + 30) particle.x = -30;

        particleCtx.beginPath();
        particleCtx.fillStyle = `rgba(212,175,55,${particle.alpha})`;
        particleCtx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        particleCtx.fill();
    }
    particleAnimId = requestAnimationFrame(animateParticles);
}

function startParticles() {
    if (!particleCtx) initParticles();
    resizeParticles();
    if (particles.length === 0) initParticles();
    if (!particleAnimId) animateParticles();
}

function stopParticles() {
    if (particleAnimId) {
        cancelAnimationFrame(particleAnimId);
        particleAnimId = null;
    }
    if (particleCtx && particleCanvas) {
        particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    }
}

function validateSectionData(data) {
    for (const id of DEPARTMENT_IDS) {
        if (!Array.isArray(data[id])) {
            throw new Error(`La sección "${id}" no contiene una lista válida en secciones.json.`);
        }
    }
    return data;
}

const sectionDataPromise = fetch('./secciones.json')
    .then(response => {
        if (!response.ok) {
            throw new Error(`No se pudo cargar secciones.json: ${response.status}`);
        }
        return response.json();
    })
    .then(validateSectionData);

function reportInitializationError(error) {
    if (loadErrorReported) return;
    loadErrorReported = true;
    console.error('No se pudo inicializar la interfaz:', error);
}

document.querySelectorAll('[data-department-nav]').forEach(button => {
    button.addEventListener('click', () => {
        scrollToDepartment(button.dataset.departmentNav);
    });
});

document.querySelector('[data-action="close-info"]')?.addEventListener('click', closeInfo);

document.addEventListener('department:open', event => {
    const id = event.detail && event.detail.id;
    if (!DEPARTMENT_IDS.includes(id)) return;

    sectionDataPromise
        .then(data => openDepartment(id, data))
        .catch(reportInitializationError);
});

window.addEventListener('resize', resizeParticles);

if (infoElement) {
    const observer = new MutationObserver(() => {
        if (infoElement.classList.contains('close')) {
            stopParticles();
        } else {
            setTimeout(startParticles, 60);
        }
    });
    observer.observe(infoElement, { attributes: true, attributeFilter: ['class'] });
}

sectionDataPromise
    .then(data => {
        DEPARTMENT_IDS.forEach(id => renderDepartment(id, data));
    })
    .catch(reportInitializationError);
