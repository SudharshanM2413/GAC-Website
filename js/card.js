const cards = document.querySelectorAll(".card");
let current = 0;

function updateCarousel() {
    const total = cards.length;

    cards.forEach((card, i) => {

        let offset = i - current;

        if (offset < -total / 2) offset += total;
        if (offset > total / 2) offset -= total;

        const scale = 1 - Math.abs(offset) * 0.15;
        const x = offset * 260;
        const z = total - Math.abs(offset);

        card.style.transform = `
            translate(-50%, -50%)
            translateX(${x}px)
            scale(${scale})
        `;

        card.style.zIndex = z;
        card.style.opacity = Math.abs(offset) > 4 ? 0 : 1;
    });
}

function autoSlide(){
    current++;
    if(current >= cards.length){
        current = 0;
    }
    updateCarousel();
}

updateCarousel();
setInterval(autoSlide, 2500);