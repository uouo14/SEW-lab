class Search {
    constructor() {
        document.querySelector("search > img").addEventListener("click", this.buscar.bind(this));
        document.querySelector("search > input").addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });
    }

    buscar() {
        var input = document.querySelector("search > input").value;
        if (input.length > 0) {
           console.log(input);
        }
    }
}