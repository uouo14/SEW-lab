class Team {
    name;
    UCIcode;
    country;
    director;
    category;
    website;
    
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

}

var team = new Team("EF EDUCATION - EASYPOST", "EFE", "Estados Unidos");
team.rellenarAtributos("Jonathan Vaughters", "UCI WorldTeam", "https://www.efprocycling.com/");

var section = document.createElement("section");
var h3 = document.createElement("h3");
h3.textContent = team.datosBasicos() + " (" + team.getPais() + ")";
section.appendChild(h3);
h3.insertAdjacentHTML("afterend", team.getInformacionSecundaria());
document.querySelector("h2").insertAdjacentElement("afterend", section);
team.getPaginaWeb();