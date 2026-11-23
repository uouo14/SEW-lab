// Lógica de consumo de la API de noticias (TheNewsApi)

class Noticias {
  constructor() {
    this.busqueda = "";
    this.url = "https://api.thenewsapi.com/v1/news/all";
    this.noticias = [];
  }

  buscar() {
    let params = new URLSearchParams({
      api_token: "bRav9Fj6CCIgZPYhLGl55DHvHFoPDewwb7ohqlmW",
      search: this.busqueda,
      lang: "es"
    });

    return fetch(`${this.url}?${params.toString()}`)
      .then(response => response.json());
  }

  procesarInformacion(json) {
    this.noticias = json.data;
  }

  mostrarNoticias() {
    let section = $('<section>');
    section.append($('<h2>').text('Noticias'));

    for (let i = 0; i < this.noticias.length; i++) {
      let noticia = this.noticias[i];
      let article = $('<article>');

      article.append($('<h3>').text(noticia.title));
      article.append($('<p>').text(noticia.description));
      article.append($('<p>').append($('<a>')
        .text(noticia.source)
        .attr('href', noticia.url)
        .attr('target', '_blank')));

      section.append(article);
    }

    $('main').append(section);
  }
}

let noticias = new Noticias();
noticias.busqueda = "Vuelta Ciclista a España 2026 EF Education";
noticias.buscar()
  .then(json => {
    noticias.procesarInformacion(json);
    noticias.mostrarNoticias();
  });
