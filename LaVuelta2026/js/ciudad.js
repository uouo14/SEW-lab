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

    getMeteorologia() {
        let apiKey = "47b790fd0fc41878c80c57c9846132cb";
        let lat = 36.7822;
        let lon = -4.0992;
        let url = "https://api.openweathermap.org/data/2.5/weather";

        return $.ajax({
            url: url,
            dataType: 'xml',
            data: {
                appid: apiKey,
                lat: lat,
                lon: lon,
                units: 'metric',
                mode: 'xml'
            }
        });
    }

    procesarXML(xml) {
        let temperatura = $(xml).find('temperature').attr('value');
        let feelsLike = $(xml).find('feels_like').attr('value');
        let humedad = $(xml).find('humidity').attr('value');
        let presion = $(xml).find('pressure').attr('value');
        let velocidadViento = $(xml).find('wind').find('speed').attr('value');
        let direccionViento = $(xml).find('wind').find('direction').attr('value');

        let sun = $(xml).find('sun');
        let sunriseStrAttr = sun.attr('rise');
        let sunsetStrAttr = sun.attr('set');

        let sunriseDate = new Date(sunriseStrAttr);
        let sunsetDate = new Date(sunsetStrAttr);

        let icono = $(xml).find('weather').attr('icon');
        let descripcion = $(xml).find('weather').attr('value');


        let sunriseStr = sunriseDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        let sunsetStr = sunsetDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

        let hoy = new Date();
        let dia = String(hoy.getDate()).padStart(2, '0');
        let mes = String(hoy.getMonth() + 1).padStart(2, '0');
        let anio = hoy.getFullYear();
        let fechaStr = dia + '/' + mes + '/' + anio;

        let section = $('<section>');
        section.append($('<h3>').text('El tiempo meteorológico hoy (' + fechaStr + ')'));

        let img = $('<img>');
        img.attr('src', 'https://openweathermap.org/img/wn/' + icono + '.png');
        img.attr('alt', descripcion);
        section.append(img);

        let ul = $('<ul>');
        ul.append($('<li>').text('Temperatura: ' + temperatura + ' °C'));
        ul.append($('<li>').text('Sensación térmica: ' + feelsLike + ' °C'));
        ul.append($('<li>').text('Humedad: ' + humedad + '%'));
        ul.append($('<li>').text('Presión atmosférica: ' + presion + ' hPa'));
        ul.append($('<li>').text('Velocidad del viento: ' + velocidadViento + ' m/s'));
        ul.append($('<li>').text('Dirección del viento: ' + direccionViento + '°'));
        ul.append($('<li>').text('Salida del sol: ' + sunriseStr));
        ul.append($('<li>').text('Puesta del sol: ' + sunsetStr));
        section.append(ul);

        $('main').append(section);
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
city.getMeteorologia().done((xml) => {
    city.procesarXML(xml);
});