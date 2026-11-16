class Formulario {
    dureza;
    descripcion;
    usuario;
    puntuacion = 0;

    constructor() {
        this.respuestasCorrectas = {
            pregunta1: "19",
            pregunta2: "210.8",
            pregunta3: "2026-09-11",
            pregunta4: "velez-malaga",
            pregunta5: "penas-blancas",
            pregunta6: "llana",
            pregunta7: ["puerto-montana", "sprint-intermedio"],
            pregunta10: "4052"
        };
        this.totalPreguntas = 9;

        const botonSubmit = document.querySelector('button[type="submit"]');
        if (botonSubmit) {
            botonSubmit.addEventListener('click', function(event) {
                this.analizar(event);
            }.bind(this));
        }
    }

    analizar(event) {
        event.preventDefault();

        const form = event.target.closest('form');
        this.puntuacion = 0;

        const respuesta1 = form.querySelector('input[name="number"]').value.trim();
        if (respuesta1 === this.respuestasCorrectas.pregunta1) {
            this.puntuacion++;
        }

        const respuesta2 = form.querySelector('input[name="length"]').value.trim();
        if (Math.abs(parseFloat(respuesta2) - parseFloat(this.respuestasCorrectas.pregunta2)) <= 1) {
            this.puntuacion++;
        }

        const respuesta3 = form.querySelector('input[name="date"]').value.trim();
        if (respuesta3 === this.respuestasCorrectas.pregunta3) {
            this.puntuacion++;
        }

        const respuesta4 = form.querySelector('select[name="start"]').value.trim();
        if (respuesta4 === this.respuestasCorrectas.pregunta4) {
            this.puntuacion++;
        }

        const respuesta5 = form.querySelector('select[name="end"]').value.trim();
        if (respuesta5 === this.respuestasCorrectas.pregunta5) {
            this.puntuacion++;
        }

        const tipoSeleccionado = form.querySelector('input[name="type"]:checked');
        const respuesta6 = tipoSeleccionado ? tipoSeleccionado.value.trim() : "";
        if (respuesta6 === this.respuestasCorrectas.pregunta6) {
            this.puntuacion++;
        }

        const hitosSeleccionados = form.querySelectorAll('input[name="milestones"]:checked');
        const respuesta7 = [];
        hitosSeleccionados.forEach(function(hito) {
            respuesta7.push(hito.value.trim());
        });
        const correctas7 = this.respuestasCorrectas.pregunta7;
        if (respuesta7.length === correctas7.length && correctas7.every(v => {
            return respuesta7.indexOf(v) !== -1;
        })) {
            this.puntuacion++;
        }

        this.dureza = form.querySelector('input[name="difficulty"]').value.trim();

        this.descripcion = form.querySelector('textarea[name="description"]').value.trim();

        this.usuario = form.querySelector('input[name="name"]').value.trim();

        const respuesta10 = form.querySelector('input[name="unevenness"]').value.trim();
        if (Math.abs(parseInt(respuesta10) - parseInt(this.respuestasCorrectas.pregunta10)) <= 200) {
            this.puntuacion++;
        }

        this.calificar();
    }

    calificar() {
        const nombre = this.usuario || "Usuario";

        let parrafo = document.createElement("p");
        parrafo.textContent = `${nombre} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;

        const form = document.querySelector("form");
        form.insertAdjacentElement("afterend", parrafo);
    }
}

var formulario = new Formulario();