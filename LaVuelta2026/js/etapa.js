// etapa.js - Lectura de archivos XML locales con File API

class Etapa {
    constructor() {
        this.xml = "";
        this.numero = "";
        this.nombre = "";
        this.fecha = "";
        this.tipo = "";
        this.longitud = "";
        this.desnivel = "";
        this.ciudadSalida = "";
        this.ciudadLlegada = "";
        this.ganador = "";
        this.velocidadMedia = "";
        this.tiempo = "";
        this.podio = [];
        this.podioGeneral = [];
        this.podioEquipo = [];
        this.latitudSalida = "";
        this.longitudSalida = "";
        this.latitudLlegada = "";
        this.longitudLlegada = "";
        this.bibliografia = [];
        this.fotos = [];
        this.videos = [];
        this.podcasts = [];

        const fileInput = document.getElementById("archivoXML");
        if (fileInput) {
            fileInput.addEventListener("change", (event) => this.cargarArchivo(event));
        }
    }

    cargarArchivo(event) {
        const file = event.target.files[0];

        if (!file) {
            return;
        }

        const reader = new FileReader();

        reader.onload = (e) => {
            this.procesarXML(e.target.result);
        };

        reader.readAsText(file);
    }

    procesarXML(xmlText) {
        this.xml = xmlText;

        try {
            const etapa = Etapa.crearDesdeXML(xmlText);
            this.numero = etapa.numero;
            this.nombre = etapa.nombre;
            this.fecha = etapa.fecha;
            this.tipo = etapa.tipo;
            this.longitud = etapa.longitud;
            this.desnivel = etapa.desnivel;
            this.ciudadSalida = etapa.ciudadSalida;
            this.ciudadLlegada = etapa.ciudadLlegada;
            this.ganador = etapa.ganador;
            this.velocidadMedia = etapa.velocidadMedia;
            this.tiempo = etapa.tiempo;
            this.podio = etapa.podio;
            this.podioGeneral = etapa.podioGeneral;
            this.podioEquipo = etapa.podioEquipo;
            this.latitudSalida = etapa.latitudSalida;
            this.longitudSalida = etapa.longitudSalida;
            this.latitudLlegada = etapa.latitudLlegada;
            this.longitudLlegada = etapa.longitudLlegada;
            this.bibliografia = etapa.bibliografia;
            this.fotos = etapa.fotos;
            this.videos = etapa.videos;
            this.podcasts = etapa.podcasts;
            this.actualizarTitulo();
            this.generarInformacionGeneral();
            this.generarClasificaciones();
            this.generarMultimedia();
            this.generarAltimetria();
            const cargador = new CargadorKML("xml/etapa.kml");
            cargador.leerArchivoKML();
            this.limpiarSelector();
        } catch (error) {
            console.error("Error: " + error.message);
        }
    }

    actualizarTitulo() {
        const h2 = document.querySelector("main h2");
        if (h2) {
            h2.textContent = "Etapa " + this.numero + ": " + this.ciudadSalida + " a " + this.ciudadLlegada + " (" + this.fecha + ")";
        }
    }

    static crearDesdeXML(xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        // Verificar errores de parseo
        const parseError = xmlDoc.querySelector("parsererror");
        if (parseError) {
            throw new Error("El archivo XML no es válido.");
        }

        // Extraer información de la etapa
        const etapaElem = xmlDoc.getElementsByTagName("etapa")[0];
        if (!etapaElem) {
            throw new Error("No se encontró información de etapa en el archivo.");
        }

        const etapa = new Etapa();
        etapa.numero = etapaElem.getAttribute("number");
        etapa.nombre = etapaElem.getAttribute("name");

        // Datos del track
        const track = xmlDoc.getElementsByTagName("track")[0];
        if (track) {
            const lengthElem = xmlDoc.getElementsByTagName("length")[0];
            const heightElem = xmlDoc.getElementsByTagName("height")[0];
            if (lengthElem) {
                etapa.longitud = lengthElem.textContent + " " + lengthElem.getAttribute("units");
            }
            if (heightElem) {
                etapa.desnivel = heightElem.textContent + " " + heightElem.getAttribute("units");
            }
        }

        // Punto de salida
        const startPoint = xmlDoc.getElementsByTagName("start-point")[0];
        if (startPoint) {
            const cityName = startPoint.getElementsByTagName("city-name")[0];
            if (cityName) {
                etapa.ciudadSalida = cityName.textContent;
            }
        }

        // Punto de llegada
        const endPoint = xmlDoc.getElementsByTagName("end-point")[0];
        if (endPoint) {
            const cityName = endPoint.getElementsByTagName("city-name")[0];
            if (cityName) {
                etapa.ciudadLlegada = cityName.textContent;
            }
        }

        // Fecha
        const dateElem = xmlDoc.getElementsByTagName("date-elem")[0];
        if (dateElem) {
            etapa.fecha = dateElem.textContent;
        }

        // Tipo de etapa
        const tipo = xmlDoc.getElementsByTagName("type")[0];
        if (tipo) {
            etapa.tipo = tipo.textContent;
        }

        // Ganador
        const winner = xmlDoc.getElementsByTagName("winner")[0];
        if (winner) {
            const name = winner.getElementsByTagName("name")[0];
            const meanSpeed = winner.getElementsByTagName("mean-speed")[0];
            const time = winner.getElementsByTagName("time")[0];
            if (name) etapa.ganador = name.textContent;
            if (meanSpeed) etapa.velocidadMedia = meanSpeed.textContent + " " + meanSpeed.getAttribute("units");
            if (time) etapa.tiempo = time.textContent;
        }

        // Podio de la etapa
        const podium = xmlDoc.getElementsByTagName("podium")[0];
        if (podium) {
            const winnerPodium = podium.getElementsByTagName("podium-winner")[0];
            const finishers = podium.getElementsByTagName("podium-finisher");
            if (winnerPodium) {
                etapa.podio.push({ nombre: winnerPodium.textContent, diferencia: "" });
            }
            for (let i = 0; i < finishers.length; i++) {
                etapa.podio.push({ nombre: finishers[i].textContent, diferencia: finishers[i].getAttribute("difference") });
            }
        }

        // Podio general
        const globalPodium = xmlDoc.getElementsByTagName("global-podium")[0];
        if (globalPodium) {
            const winnerGP = globalPodium.getElementsByTagName("podium-winner")[0];
            const finishersGP = globalPodium.getElementsByTagName("podium-finisher");
            if (winnerGP) {
                etapa.podioGeneral.push({ nombre: winnerGP.textContent, diferencia: "" });
            }
            for (let i = 0; i < finishersGP.length; i++) {
                etapa.podioGeneral.push({ nombre: finishersGP[i].textContent, diferencia: finishersGP[i].getAttribute("difference") });
            }
        }

        // Podio por equipos
        const teamPodium = xmlDoc.getElementsByTagName("team-podium")[0];
        if (teamPodium) {
            const winnerTP = teamPodium.getElementsByTagName("podium-winner")[0];
            const finishersTP = teamPodium.getElementsByTagName("podium-finisher");
            if (winnerTP) {
                etapa.podioEquipo.push({ nombre: winnerTP.textContent, diferencia: "" });
            }
            for (let i = 0; i < finishersTP.length; i++) {
                etapa.podioEquipo.push({ nombre: finishersTP[i].textContent, diferencia: finishersTP[i].getAttribute("difference") });
            }
        }

        // Coordenadas de salida
        if (startPoint) {
            const startPointCoord = startPoint.getElementsByTagName("point")[0];
            if (startPointCoord) {
                etapa.latitudSalida = startPointCoord.getAttribute("latitude");
                etapa.longitudSalida = startPointCoord.getAttribute("longitude");
            }
        }

        // Coordenadas de llegada
        if (endPoint) {
            const endPointCoord = endPoint.getElementsByTagName("point")[0];
            if (endPointCoord) {
                etapa.latitudLlegada = endPointCoord.getAttribute("latitude");
                etapa.longitudLlegada = endPointCoord.getAttribute("longitude");
            }
        }

        // Bibliografía
        const bibliography = xmlDoc.getElementsByTagName("bibliography")[0];
        if (bibliography) {
            const entries = bibliography.getElementsByTagName("bibliography-entry");
            for (let i = 0; i < entries.length; i++) {
                etapa.bibliografia.push(entries[i].textContent);
            }
        }

        // Galería de fotos
        const photoGalery = xmlDoc.getElementsByTagName("photo-galery")[0];
        if (photoGalery) {
            const photos = photoGalery.getElementsByTagName("photo");
            for (let i = 0; i < photos.length; i++) {
                etapa.fotos.push(photos[i].textContent);
            }
        }

        // Galería de vídeos
        const videoGalery = xmlDoc.getElementsByTagName("video-galery")[0];
        if (videoGalery) {
            const videos = videoGalery.getElementsByTagName("video");
            for (let i = 0; i < videos.length; i++) {
                etapa.videos.push(videos[i].textContent);
            }
        }

        // Galería de podcasts
        const podcastGalery = xmlDoc.getElementsByTagName("podcast-galery")[0];
        if (podcastGalery) {
            const podcasts = podcastGalery.getElementsByTagName("podcast");
            for (let i = 0; i < podcasts.length; i++) {
                etapa.podcasts.push(podcasts[i].textContent);
            }
        }

        return etapa;
    }


    generarInformacionGeneral() {
        const main = document.querySelector("main");
        if (!main) return;

        // Eliminar sección previa si existe
        const existingSection = main.querySelector("section.etapa-informacion-general");
        if (existingSection) {
            existingSection.remove();
        }

        const section = document.createElement("section");
        section.classList.add("etapa-informacion-general");

        // Encabezado Datos
        const h3 = document.createElement("h3");
        h3.textContent = "Datos";
        section.appendChild(h3);

        // Lista no ordenada con información general
        const ul = document.createElement("ul");

        const datos = [
            { etiqueta: "Longitud", valor: this.longitud },
            { etiqueta: "Desnivel positivo", valor: this.desnivel },
            { etiqueta: "Tiempo del ganador", valor: this.tiempo },
            { etiqueta: "Coordenadas de salida", valor: this.latitudSalida + ", " + this.longitudSalida },
            { etiqueta: "Coordenadas de la meta", valor: this.latitudLlegada + ", " + this.longitudLlegada }
        ];

        for (let i = 0; i < datos.length; i++) {
            const li = document.createElement("li");
            const strong = document.createElement("strong");
            strong.textContent = datos[i].etiqueta + ": ";
            li.appendChild(strong);
            li.appendChild(document.createTextNode(datos[i].valor));
            ul.appendChild(li);
        }

        section.appendChild(ul);

        // Encabezado Referencias
        const h4 = document.createElement("h4");
        h4.textContent = "Referencias";
        section.appendChild(h4);

        // Lista no ordenada con enlaces de bibliografía
        const refUl = document.createElement("ul");
        for (let i = 0; i < this.bibliografia.length; i++) {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = this.bibliografia[i];
            a.target = "_blank";
            a.textContent = this.bibliografia[i];
            li.appendChild(a);
            refUl.appendChild(li);
        }
        section.appendChild(refUl);

        // Insertar la sección después del input de archivo
        const fileInput = document.getElementById("archivoXML");
        if (fileInput && fileInput.nextSibling) {
            main.insertBefore(section, fileInput.nextSibling);
        } else {
            main.appendChild(section);
        }
    }

    generarClasificaciones() {
        const main = document.querySelector("main");
        if (!main) return;

        // Eliminar sección previa si existe
        const existingSection = main.querySelector("section.etapa-clasificaciones");
        if (existingSection) {
            existingSection.remove();
        }

        const section = document.createElement("section");
        section.classList.add("etapa-clasificaciones");

        // Encabezado Clasificaciones
        const h3 = document.createElement("h3");
        h3.textContent = "Clasificaciones";
        section.appendChild(h3);

        // Definir las clasificaciones con sus títulos y datos
        const clasificaciones = [
            { titulo: "Clasificación de la etapa", datos: this.podio },
            { titulo: "Clasificación General", datos: this.podioGeneral },
            { titulo: "Clasificación General por Equipos", datos: this.podioEquipo }
        ];

        for (let i = 0; i < clasificaciones.length; i++) {
            // Encabezado h4 para cada tipo de clasificación
            const h4 = document.createElement("h4");
            h4.textContent = clasificaciones[i].titulo;
            section.appendChild(h4);

            // Lista ordenada con los clasificados
            const ol = document.createElement("ol");
            for (let j = 0; j < clasificaciones[i].datos.length; j++) {
                const li = document.createElement("li");
                const item = clasificaciones[i].datos[j];
                li.appendChild(document.createTextNode(item.nombre));
                if (item.diferencia) {
                    const span = document.createElement("span");
                    span.textContent = " (" + item.diferencia + ")";
                    li.appendChild(span);
                }
                ol.appendChild(li);
            }
            section.appendChild(ol);
        }

        // Insertar la sección después de la sección de información general
        const infoSection = main.querySelector("section.etapa-informacion-general");
        if (infoSection && infoSection.nextSibling) {
            main.insertBefore(section, infoSection.nextSibling);
        } else {
            main.appendChild(section);
        }
    }

    generarMultimedia() {
        const main = document.querySelector("main");
        if (!main) return;

        // Eliminar sección previa si existe
        const existingSection = main.querySelector("section.etapa-multimedia");
        if (existingSection) {
            existingSection.remove();
        }

        const section = document.createElement("section");
        section.classList.add("etapa-multimedia");

        // Encabezado Multimedia
        const h3 = document.createElement("h3");
        h3.textContent = "Multimedia";
        section.appendChild(h3);

        // Imágenes
        for (let i = 0; i < this.fotos.length; i++) {
            const img = document.createElement("img");
            img.src = "multimedia/" + this.fotos[i];
            img.alt = "Imagen de la etapa " + this.numero;
            section.appendChild(img);
        }

        // Vídeos
        for (let i = 0; i < this.videos.length; i++) {
            const video = document.createElement("video");
            video.setAttribute("controls", "");
            const source = document.createElement("source");
            source.src = "multimedia/" + this.videos[i];
            source.type = "video/mp4";
            video.appendChild(source);
            section.appendChild(video);
        }

        // Podcasts (audio)
        for (let i = 0; i < this.podcasts.length; i++) {
            const audio = document.createElement("audio");
            audio.setAttribute("controls", "");
            const source = document.createElement("source");
            source.src = "multimedia/" + this.podcasts[i];
            source.type = "audio/mpeg";
            audio.appendChild(source);
            section.appendChild(audio);
        }

        // Insertar la sección después de la sección de clasificaciones
        const clasifSection = main.querySelector("section.etapa-clasificaciones");
        if (clasifSection && clasifSection.nextSibling) {
            main.insertBefore(section, clasifSection.nextSibling);
        } else {
            main.appendChild(section);
        }
    }

    generarAltimetria() {
        const main = document.querySelector("main");
        if (!main) return;

        // Eliminar sección previa si existe
        const existingSection = main.querySelector("section.etapa-altimetria");
        if (existingSection) {
            existingSection.remove();
        }

        const section = document.createElement("section");
        section.classList.add("etapa-altimetria");

        // Encabezado Altimetría
        const h3 = document.createElement("h3");
        h3.textContent = "Altimetría";
        section.appendChild(h3);

        // Imagen del gráfico de altimetría
        const img = document.createElement("img");
        img.src = "xml/altimetria.svg";
        img.alt = "Altimetría de la etapa " + this.numero;
        section.appendChild(img);

        // Insertar la sección después de la sección de multimedia
        const multimediaSection = main.querySelector("section.etapa-multimedia");
        if (multimediaSection && multimediaSection.nextSibling) {
            main.insertBefore(section, multimediaSection.nextSibling);
        } else {
            main.appendChild(section);
        }
    }

    limpiarSelector() {
        const label = document.querySelector("main label[for='archivoXML']");
        if (label) {
            label.remove();
        }
        const fileInput = document.getElementById("archivoXML");
        if (fileInput) {
            fileInput.remove();
        }
    }

}

// CargadorKML - Consumo de servicios web de cartografía con Leaflet

class CargadorKML {
    constructor(ruta) {
        this.ruta_kml = ruta;
        this.xml = "";
        this.puntos_kml = [];
        this.salida = null;
    }

    leerArchivoKML() {
        return fetch(this.ruta_kml)
            .then((response) => {
                return response.text();
            })
            .then((kmlText) => {
                this.xml = kmlText;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch((error) => {
                console.error("Error al cargar el archivo KML:", error);
            });
    }

    procesarArchivoKML() {
        const parser = new DOMParser();
        const kmlDoc = parser.parseFromString(this.xml, "application/xml");

        const parseError = kmlDoc.querySelector("parsererror");
        if (parseError) {
            console.error("Error al parsear el archivo KML.");
            return;
        }

        // Extraer todos los Placemark que contienen Point (puntos)
        const placemarks = kmlDoc.getElementsByTagName("Placemark");
        for (let i = 0; i < placemarks.length; i++) {
            const placemark = placemarks[i];

            // Saltar los Placemark que contienen LineString (ruta)
            const lineString = placemark.getElementsByTagName("LineString")[0];
            if (lineString) {
                continue;
            }

            const point = placemark.getElementsByTagName("Point")[0];
            if (!point) continue;

            const coordsElem = point.getElementsByTagName("coordinates")[0];
            if (!coordsElem) continue;

            const coords = coordsElem.textContent.trim().split(",");
            const lon = parseFloat(coords[0]);
            const lat = parseFloat(coords[1]);

            const nameElem = placemark.getElementsByTagName("name")[0];
            const nameText = nameElem ? nameElem.textContent.trim() : "";

            const styleElem = placemark.getElementsByTagName("styleUrl")[0];
            const styleText = styleElem ? styleElem.textContent.trim() : "";

            const punto = {
                lat: lat,
                lon: lon,
                nombre: nameText,
                estilo: styleText
            };

            this.puntos_kml.push(punto);

            // El punto de salida es el primero con estilo #red
            if (styleText === "#red" && !this.salida) {
                this.salida = { lat: lat, lon: lon, nombre: nameText };
            }
        }

    }

    insertarCapaKML() {
        const main = document.querySelector("main");
        if (!main) return;

        // Crear el encabezado h3 "Mapa dinámico"
        const h3 = document.createElement("h3");
        h3.textContent = "Mapa dinámico";
        main.appendChild(h3);

        // Crear el div para el mapa dinámico
        const mapaDiv = document.createElement("div");
        mapaDiv.id = "mapa";
        main.appendChild(mapaDiv);

        // Inicializar el mapa centrado en el punto de salida
        const centro = this.salida ? [this.salida.lat, this.salida.lon] : [36.6, -4.8];
        const mapa = L.map(mapaDiv).setView(centro, 10);

        // Añadir capa base de OpenStreetMap
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(mapa);

        // Dibujar marcadores para cada punto
        for (let i = 0; i < this.puntos_kml.length; i++) {
            const punto = this.puntos_kml[i];
            L.marker([punto.lat, punto.lon]).addTo(mapa);
        }

        // Extraer y dibujar la ruta (LineString) del KML
        const lineStrings = (function () {
            const parser = new DOMParser();
            const kmlDoc = parser.parseFromString(this.xml, "application/xml");
            return kmlDoc.getElementsByTagName("LineString");
        }).call(this);

        for (let j = 0; j < lineStrings.length; j++) {
            const lineString = lineStrings[j];
            const coordsElem = lineString.getElementsByTagName("coordinates")[0];
            if (!coordsElem) continue;

            const coordsText = coordsElem.textContent.trim();
            const coordPairs = coordsText.split(" ");
            const latLngs = [];

            for (let k = 0; k < coordPairs.length; k++) {
                if (coordPairs[k].trim() === "") continue;
                const parts = coordPairs[k].split(",");
                const lon = parseFloat(parts[0]);
                const lat = parseFloat(parts[1]);
                latLngs.push([lat, lon]);
            }

            // Dibujar la línea de la ruta
            L.polyline(latLngs, {
                color: "#B01717",
                weight: 4,
                opacity: 0.8
            }).addTo(mapa);
        }

        // Colocar marcador en el punto de salida
        if (this.salida) {
            L.marker([this.salida.lat, this.salida.lon]).addTo(mapa);
        }
    }
}

document.addEventListener("DOMContentLoaded", function () {
    new Etapa();
});
