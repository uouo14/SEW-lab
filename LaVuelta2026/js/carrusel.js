class Carrusel {
    busqueda = "vuelta ciclista";
    actual = 0;
    maximo = 4;
    imagenes = [];
    flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

    getFotografias() {
        $.getJSON(this.flickrAPI,
            {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            })
            .done((data) => {
                this.procesarJSONFotografias(data);
                this.mostrarFotografias();
            });
    }

    procesarJSONFotografias(data) {
        for (let i = 0; i < data.items.length && i < this.maximo; i++) {
            let imgSrc = data.items[i].media.m.replace("_m.", "_z.");
            this.imagenes.push(imgSrc);
        }
    }

    mostrarFotografias() {
        if (this.imagenes.length === 0) return;

        let article = $('<article>');
        article.append($('<h2>').text('Instantáneas de LaVuelta'));
        article.append($('<img>').attr('src', this.imagenes[0]).attr('alt', 'Imagen de Flickr'));
        $('main').append(article);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }
        $('article img').attr('src', this.imagenes[this.actual]);
    }
}

function iniciarCarrusel() {
    let carrusel = new Carrusel();
    carrusel.getFotografias();
}

iniciarCarrusel();