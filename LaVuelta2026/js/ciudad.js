class City {
    name;
    country;
    demonym;
    population;
    coordinates;

    constructor(name, country, demonym) {
        this.name = name;
        this.country = country;
        this.demonym = demonym;
    }

    rellenarAtributos(population, coordinates) {
        this.population = population;
        this.coordinates = coordinates;
    }

    getCiudad() {
        return this.name;
    }

    getPais() {
        return this.country;
    }

    getInformacionSecundaria() {
        return "<ul><li>Gentilicio: " + this.demonym + "</li>" +
            "<li>Población: " + this.population + "</li></ul>";
    }

    escribeCoordenadas() {
        var newChild = document.createElement("p");
        newChild.textContent = "Coordenadas: " + this.coordinates;
        document.querySelector("section:first-of-type").appendChild(newChild);
    }

}

city = new City("Vélez-Málaga", "España", "Veleño");
city.rellenarAtributos(86048, "36°46'56\"N 4°05'57\"O");

let section = document.createElement("section");
let h3 = document.createElement("h3");
h3.textContent = city.getCiudad() + " (" + city.getPais() + ")";
section.appendChild(h3);
h3.insertAdjacentHTML("afterend", city.getInformacionSecundaria());
document.querySelector("h2").insertAdjacentElement("afterend", section);
city.escribeCoordenadas();