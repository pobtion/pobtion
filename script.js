/* Background animation */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  function highlightBox(element) {
    gsap.to(element, {
      backgroundColor: "rgba(218, 106, 0, 1)",
      scale: 1.1,
      duration: 0,
      overwrite: true
    });

    gsap.to(element, {
      backgroundColor: "rgba(70, 70, 70, 0)",
      scale: 1,
      duration: 0.7,
      ease: "power1.inOut"
    });
  }

  document.querySelectorAll('.background_box-bg').forEach(box => {
    box.addEventListener('mouseenter', () => {
      highlightBox(box);
    });
  });

  gsap.to(".background_box", {
    duration: 0.7,
    borderColor: 'rgba(28, 28, 28, 1)',
    ease: "power2.inOut",
    stagger: {
      grid: [10, 15],
      from: "random",
      amount: 2,
      repeat: -1,
      yoyo: true
    }
  });
});

/* Nav system */

const navItems = document.querySelectorAll("nav ul li");
const indicator = document.querySelector("nav span");

function setIndicatorPosition(item) {
  if (!item || !indicator) return;

  const navEl = item.closest('nav') || document.querySelector('nav');
  const navRect = navEl.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();

  const left = itemRect.left - navRect.left + itemRect.width / 2 - indicator.offsetWidth / 2;
  indicator.style.left = `${left}px`;
}

navItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    localStorage.setItem("activeNavIndex", index);
    setIndicatorPosition(item);
    navItems.forEach((li) => li.classList.remove("active"));
    item.classList.add("active");
  });
});

function initializeNav() {
  const savedIndex = localStorage.getItem("activeNavIndex");
  let initialIndex = savedIndex !== null ? parseInt(savedIndex) : 0;

  if (window.location.pathname === "/" || window.location.pathname.includes("index.html")) {
    initialIndex = 0;
  }

  const initialItem = navItems[initialIndex] || navItems[0];
  navItems.forEach((li) => li.classList.remove("active"));
  initialItem.classList.add("active");
  requestAnimationFrame(() => setIndicatorPosition(initialItem));
}

window.addEventListener('resize', () => {
  const active = document.querySelector('nav ul li.active');
  if (active) setIndicatorPosition(active);
});

initializeNav();

document.addEventListener("scroll", () => {
  const nav = document.querySelector("nav");
  if (window.scrollY > 400) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }
});

/* Cursor system */

window.addEventListener("mousemove", (e) => {
  const cursor = document.getElementById("cursor");
  if (!cursor) return;

  setTimeout(() => {
    cursor.style.top = e.clientY + "px";
    cursor.style.left = e.clientX + "px";
  }, 40);
});

const cursor = document.querySelector(".cursor");
const hoverElements = document.querySelectorAll(".grid-item a, .grid-item img, .custom-video, #anchor, #og-logo");

hoverElements.forEach((element) => {
  element.addEventListener("mouseenter", () => {
    cursor.style.transform = "scale(1.5)";
  });

  element.addEventListener("mouseleave", () => {
    cursor.style.transform = "scale(1)";
  });
});

/* Icon reveal animation */

const icons = document.querySelectorAll(".reveal-icon");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add("show");
        }, index * 150);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

icons.forEach((icon) => observer.observe(icon));

/* Img slider & popup */

class DraggableSlider {
  constructor() {
    this.slider = document.querySelector('.slider');
    this.items = document.querySelectorAll('.slider .item');
    this.isDragging = false;
    this.startPos = 0;
    this.currentTranslate = 0;
    this.prevTranslate = 0;

    if (this.slider) {
      this.init();
    }
  }

  init() {
    this.slider.addEventListener('mousedown', this.touchStart.bind(this));
    this.slider.addEventListener('mousemove', this.touchMove.bind(this));
    this.slider.addEventListener('mouseup', this.touchEnd.bind(this));
    this.slider.addEventListener('mouseleave', this.touchEnd.bind(this));

    this.slider.addEventListener('touchstart', this.touchStart.bind(this));
    this.slider.addEventListener('touchmove', this.touchMove.bind(this));
    this.slider.addEventListener('touchend', this.touchEnd.bind(this));

    this.slider.addEventListener('contextmenu', (e) => {
      if (this.isDragging) e.preventDefault();
    });

    this.items.forEach(item => {
      const img = item.querySelector('img');
      if (img) {
        img.addEventListener('dragstart', (e) => e.preventDefault());
      }
    });
  }

  touchStart(event) {
    this.isDragging = true;
    this.startPos = this.getPositionX(event);
    this.slider.classList.add('dragging');

    this.items.forEach(item => {
      item.style.animationPlayState = 'paused';
    });
  }

  touchMove(event) {
    if (!this.isDragging) return;

    event.preventDefault();
    const currentPosition = this.getPositionX(event);
    this.currentTranslate = this.prevTranslate + currentPosition - this.startPos;

    this.items.forEach((item) => {
      item.style.transform = `translateX(${this.currentTranslate}px)`;
    });
  }

  touchEnd() {
    this.isDragging = false;
    this.prevTranslate = this.currentTranslate;
    this.slider.classList.remove('dragging');

    setTimeout(() => {
      this.items.forEach(item => {
        item.style.animationPlayState = 'running';
        item.style.transform = '';
      });
      this.currentTranslate = 0;
      this.prevTranslate = 0;
    }, 1000);
  }

  getPositionX(event) {
    return event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
  }
}

class ImagePopup {
  constructor() {
    this.popup = document.getElementById('imagePopup');
    this.popupImage = document.getElementById('popupImage');
    this.closeBtn = document.getElementById('closePopup');
    this.sliderImages = document.querySelectorAll('.slider-image');

    if (this.popup) {
      this.init();
    }
  }

  init() {
    this.sliderImages.forEach(img => {
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openPopup(img.src, img.alt);
      });
    });

    this.closeBtn.addEventListener('click', () => this.closePopup());
    this.popup.addEventListener('click', (e) => {
      if (e.target === this.popup) {
        this.closePopup();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.popup.style.display === 'block') {
        this.closePopup();
      }
    });
  }

  openPopup(src, alt) {
    this.popupImage.src = src;
    this.popupImage.alt = alt;
    this.popup.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  closePopup() {
    this.popup.style.display = 'none';
    document.body.style.overflow = 'auto';
  }
}

/* Logo interactions */

document.addEventListener('DOMContentLoaded', () => {
  const logo = document.getElementById('anchor');
  const ogLogo = document.getElementById('og-logo');
  
  function addLogoFunctionality(logoElement) {
    if (logoElement) {
      logoElement.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
      
      logoElement.addEventListener('mousedown', () => {
        logoElement.classList.add('logo-pressed');
      });

      logoElement.addEventListener('mouseup', () => {
        setTimeout(() => logoElement.classList.remove('logo-pressed'), 120);
      });

      logoElement.addEventListener('mouseleave', () => {
        logoElement.classList.remove('logo-pressed');
      });
    }
  }
  
  addLogoFunctionality(logo);
  addLogoFunctionality(ogLogo);
});

/* Page transition */

document.addEventListener('DOMContentLoaded', () => {
  const ease = "power4.inOut";

  document.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const href = link.getAttribute("href");

      if (href && !href.startsWith("#") && href !== window.location.pathname) {
        animateTransition().then(() => {
          window.location.href = href;
        });
      }
    });
  });

  revealTransition().then(() => {
    gsap.set(".block", { visibility: "hidden" });
  });

  function revealTransition() {
    return new Promise((resolve) => {
      gsap.set(".block", { scaleY: 1 });
      gsap.to(".block", {
        scaleY: 0,
        duration: 1,
        stagger: {
          each: 0.1,
          from: "start",
          grid: "auto",
          axis: "x",
        },
        ease: ease,
        onComplete: resolve,
      });
    });
  }

  function animateTransition() {
    return new Promise((resolve) => {
      gsap.set(".block", { visibility: "visible", scaleY: 0 });
      gsap.to(".block", {
        scaleY: 1,
        duration: 1,
        stagger: {
          each: 0.1,
          from: "start",
          grid: [2, 5],
          axis: "x",
        },
        ease: ease,
        onComplete: resolve,
      });
    });
  }
});

/* Initialization */

document.addEventListener('DOMContentLoaded', () => {
  new DraggableSlider();
  new ImagePopup();
});