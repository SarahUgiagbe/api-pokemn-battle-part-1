console.log("JS loaded")

const url = "https://pokeapi.co/api/v2/pokemon"

const fetchPokemonData = (pokemonId) => {
    const apiUrl = url + "/" + pokemonId
    return fetch(apiUrl).then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch with data ID " + pokemonId)
        }
        return response.json()
    })
}

const updateHealthBar = (fighterElement) => {
    const maxHp = Number(fighterElement.dataset.maxHp)
    const hp = Number(fighterElement.dataset.hp)
    const percent = (hp / maxHp) * 100

    const fill = fighterElement.querySelector(".healthfill")
    fill.style.width = percent + "%"

    fill.classList.remove("medium", "low")
    if (percent <= 25) {
        fill.classList.add("low")
    } else if (percent <= 50) {
        fill.classList.add("medium")
    }

    fighterElement.querySelector(".hptext").textContent = "HP " + hp + " / " + maxHp
}

const takeDamage = (fighterElement, damage) => {
    const newHp = Math.max(0, Number(fighterElement.dataset.hp) - damage)
    fighterElement.dataset.hp = newHp
    updateHealthBar(fighterElement)
}

const updatePokemonCard = (fighterElement, pokemonData) => {
    const name = pokemonData.species.name
    const picture = pokemonData.sprites.front_default
    const type = pokemonData.types[0].type.name
    const hp = pokemonData.stats[0].base_stat

    fighterElement.querySelector("h3").textContent = type
    fighterElement.querySelector("h2").textContent = name
    fighterElement.querySelector("img").src = picture
    fighterElement.querySelector("img").alt = name
    fighterElement.querySelector(".pokemon").className = "pokemon " + type

    fighterElement.dataset.maxHp = hp
    fighterElement.dataset.hp = hp
    updateHealthBar(fighterElement)
}

const getRandomPokemonId = () => {
    return Math.floor(Math.random() * 151) + 1
}

const displayRandomPokemon = () => {
    const fighters = document.querySelectorAll(".fighter")

    fighters.forEach((fighterElement) => {
        const randomPokemonId = getRandomPokemonId()

        fetchPokemonData(randomPokemonId)
            .then((pokemonData) => {
                updatePokemonCard(fighterElement, pokemonData)
            })
            .catch((error) => {
                console.log("Something went wrong:", error.message)
            })
    })
}

displayRandomPokemon()