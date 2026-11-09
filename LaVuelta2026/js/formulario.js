class Form {

    constructor() {
        this.respuestasCorrectas = {
            pregunta1: "19",
            pregunta2: "210.8",
            pregunta3: "2026-09-11",
            pregunta4: "velez-malaga",
            pregunta5: "penas-blancas",
            pregunta6: "llana",
            pregunta7: ["puerto-montana", "sprint-intermedio"],
            pregunta8: "8",
            pregunta10: "4052"
        };
        this.respuestasUsuario = {};
        this.aciertos = 0;
        this.totalPreguntas = 9;
        this.puntuación = 0;

        const botonSubmit = document.querySelector('button[type="submit"]');
        if (botonSubmit) {
            botonSubmit.addEventListener('click', function(event) {
                this.analizar(event);
            }.bind(this));
        }
    }

    analizar(event) {
        event.preventDefault();

        const formulario = event.target;

        this.respuestasUsuario.pregunta1 = formulario.elements["number"].value.trim();
        this.respuestasUsuario.pregunta2 = formulario.elements["length"].value.trim();
        this.respuestasUsuario.pregunta3 = formulario.elements["date"].value.trim();
        this.respuestasUsuario.pregunta4 = formulario.elements["start"].value.trim();
        this.respuestasUsuario.pregunta5 = formulario.elements["end"].value.trim();

        const tipoSeleccionado = formulario.querySelector('input[name="type"]:checked');
        this.respuestasUsuario.pregunta6 = tipoSeleccionado ? tipoSeleccionado.value.trim() : "";

        const hitosSeleccionados = formulario.querySelectorAll('input[name="milestones"]:checked');
        this.respuestasUsuario.pregunta7 = [];
        hitosSeleccionados.forEach(function(hito) {
            this.respuestasUsuario.pregunta7.push(hito.value.trim());
        }.bind(this));

        this.respuestasUsuario.pregunta8 = formulario.elements["difficulty"].value.trim();
        this.respuestasUsuario.pregunta10 = formulario.elements["uneveness"].value.trim();
        this.respuestasUsuario.pregunta11 = formulario.elements["name"].value.trim();

        this.calificar();
    }

    calificar() {
        this.aciertos = 0;

        if (this.respuestasUsuario.pregunta1 === this.respuestasCorrectas.pregunta1) {
            this.aciertos++;
        }

        if (Math.abs(parseFloat(this.respuestasUsuario.pregunta2) - parseFloat(this.respuestasCorrectas.pregunta2)) <= 1) {
            this.aciertos++;
        }

        if (this.respuestasUsuario.pregunta3 === this.respuestasCorrectas.pregunta3) {
            this.aciertos++;
        }

        if (this.respuestasUsuario.pregunta4 === this.respuestasCorrectas.pregunta4) {
            this.aciertos++;
        }

        if (this.respuestasUsuario.pregunta5 === this.respuestasCorrectas.pregunta5) {
            this.aciertos++;
        }

        if (this.respuestasUsuario.pregunta6 === this.respuestasCorrectas.pregunta6) {
            this.aciertos++;
        }

        const correctas7 = this.respuestasCorrectas.pregunta7;
        const usuario7 = this.respuestasUsuario.pregunta7;
        if (usuario7.length === correctas7.length && correctas7.every(v => {
            return usuario7.indexOf(v) !== -1;
        })) {
            this.aciertos++;
        }

        if (Math.abs(parseInt(this.respuestasUsuario.pregunta8) - parseInt(this.respuestasCorrectas.pregunta8)) <= 2) {
            this.aciertos++;
        }

        if (Math.abs(parseInt(this.respuestasUsuario.pregunta10) - parseInt(this.respuestasCorrectas.pregunta10)) <= 200) {
            this.aciertos++;
        }

        const nota = (this.aciertos / this.totalPreguntas) * 10;
        const nombre = this.respuestasUsuario.pregunta11 || "Usuario";

        let resultado = document.createElement("div");
        resultado.id = "resultado";
        resultado.innerHTML = "<h3>Resultados</h3>" +
            "<p>" + nombre + ", has acertado " + this.aciertos + " de " + this.totalPreguntas + " preguntas.</p>" +
            "<p>Tu calificacion es: " + nota.toFixed(2) + " / 10</p>";

        const main = document.querySelector("main");
        main.appendChild(resultado);
    }
}