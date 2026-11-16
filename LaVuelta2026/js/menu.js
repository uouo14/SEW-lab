/* Clase para gestionar el menú de navegación en dispositivos móviles */

class Menu {
    boton;
    menu;

    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header > nav");

        this.boton.addEventListener("click", function (event) {
            this.desplegar(event);
        }.bind(this));
    }

    desplegar(event) {
        this.menu.classList.toggle("abierto");

        if (this.menu.classList.contains("abierto")) {
            this.boton.textContent = "✕";
            this.boton.setAttribute("aria-expanded", "true");
        } else {
            this.boton.textContent = "☰";
            this.boton.setAttribute("aria-expanded", "false");
        }
    }
}

const menu = new Menu();
