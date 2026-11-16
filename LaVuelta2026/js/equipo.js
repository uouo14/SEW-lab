class Team {
    name;
    UCIcode;
    country;
    director;
    category;
    website;
    alineation = [];

    constructor(name, UIcode, country) {
        this.name = name;
        this.UCIcode = UIcode;
        this.country = country;
    }

    rellenarAtributos(director, category, website) {
        this.director = director;
        this.category = category;
        this.website = website;
    }

    datosBasicos() {
        return `${this.name} [${this.UCIcode}]`
    }

    getPais() {
        return this.country;
    }

    getInformacionSecundaria() {
        return `<ul><li>Director: ${this.director}</li>` +
            `<li>Categoría: ${this.category}</li></ul>`;
    }

    getPaginaWeb() {
        document.querySelector("section:first-of-type").insertAdjacentHTML("beforeend", `<p>Página web: <a href="${this.website}">${this.website}</a></p>`);
    }

    async leerEquipo() {
        fetch("./mutimedia/lavuelta.json")
            .then(response => response.json())
            .then(data => {
                var teamData = data.equipos.find(e => e.codigo_uci == "EFE");
                this.alinearCiclistas(teamData.corredores);
                this.mostrarAlineacion();
            });
    }

    alinearCiclistas(ciclistas) {
        ciclistas.forEach(ciclista => {
            let ciclistaObj = new Ciclista(ciclista.nombre, ciclista.apellidos, ciclista.dorsal, ciclista.fecha_nacimiento, ciclista.nacionalidad);
            this.alineation.push(ciclistaObj);
        });
    }

    mostrarAlineacion() {
        this.alineation.sort((a, b) => a.dorsal - b.dorsal);

        var section = document.querySelector("main > section:last-of-type");
        for (var i = 0; i < this.alineation.length; i++) {
            let ciclista = this.alineation[i];
            let name = ciclista.name + " " + ciclista.surname;

            let article = document.createElement("article");

            let h4 = document.createElement("h4");
            h4.textContent = name;
            article.appendChild(h4);

            let img = document.createElement("img");
            img.src = "mutimedia/ciclista.png";
            img.alt = "Imagen del ciclista";
            img.width = 128;
            img.height = 128;
            article.appendChild(img);

            let pDorsal = document.createElement("p");
            pDorsal.textContent = ciclista.dorsal;
            article.appendChild(pDorsal);

            let pInfo = document.createElement("p");
            pInfo.textContent = ciclista.birthdate + " - " + ciclista.nationality;
            article.appendChild(pInfo);

            section.appendChild(article);
        }
    }

}

class Ciclista {
    name;
    surname;
    dorsal;
    birthdate;
    nationality;

    constructor(name, surname, dorsal, birthdate, nationality) {
        this.name = name;
        this.surname = surname;
        this.dorsal = dorsal;
        this.birthdate = birthdate;
        this.nationality = nationality;
    }

    getNombreCompleto() {
        return `${this.name} - ${this.surname}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.birthdate}, ${this.nationality}`;
    }
}

var team = new Team("EF EDUCATION - EASYPOST", "EFE", "Estados Unidos");
team.rellenarAtributos("Jonathan Vaughters", "UCI WorldTeam", "https://www.efprocycling.com/");

function mostrarInformacion() {
    var section = document.createElement("section");
    var h3 = document.createElement("h3");
    h3.textContent = team.datosBasicos() + " (" + team.getPais() + ")";
    section.appendChild(h3);
    h3.insertAdjacentHTML("afterend", team.getInformacionSecundaria());
    document.querySelector("h2").insertAdjacentElement("afterend", section);
    team.getPaginaWeb();
    team.leerEquipo();
}

mostrarInformacion();