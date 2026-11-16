/* Clase para gestionar el buscador del proyecto */

class Buscador {
    constructor() {
        const search = document.querySelector("search");

        const img = search.querySelector("label > img");
        img.addEventListener("click", function (event) {
            this.buscar(event);
        }.bind(this));

        const input = search.querySelector("input");
        input.addEventListener("keypress", function (event) {
            if (event.key === "Enter") {
                this.buscar(event);
            }
        }.bind(this));
    }

    limpiar_busqueda() {
        var marks = document.querySelectorAll("mark");

        marks.forEach(function (mark) {
            var text = document.createTextNode(mark.textContent);
            mark.replaceWith(text);
        });

        document.body.normalize();
    }

    buscar(event) {
        this.limpiar_busqueda();

        var resultados = [];
        var input = document.querySelector("search > input");
        var texto = input.value;

        if (texto !== "") {
            var regexp = new RegExp(texto, 'gi');

            var nodos = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);

            var nodo = nodos.nextNode();

            while (nodo !== null) {
                if (regexp.test(nodo.textContent)) {
                    resultados.push(nodo);
                }
                nodo = nodos.nextNode();
            }

            resultados.forEach(function (nodo) {
                var new_text = nodo.textContent.replaceAll(regexp, '<mark>$&</mark>');
                nodo.parentElement.innerHTML = new_text;
            });
        }
    }
}

const buscador = new Buscador();
