const url = "https://pokeapi.co/api/v2/pokemon"

const fighters = document.querySelectorAll(".fighter")
const message = document.querySelector("#message")
const newBattleBtn = document.querySelector("#newbattle")

let turn = 0
let gameOver = true
let busy = false

const fetchPokemonData = (pokemonId) => {
    const apiUrl = url + "/" + pokemonId
    return fetch(apiUrl).then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch with data ID " + pokemonId)
        }
        return response.json()
    })
}

const getRandomPokemonId = () => {
    return Math.floor(Math.random() * 151) + 1
}

const updateHealthBar = (fighter) => {
    const maxHp = Number(fighter.dataset.maxHp)
    const hp = Number(fighter.dataset.hp)
    const percent = (hp / maxHp) * 100

    const fill = fighter.querySelector(".healthfill")
    fill.style.width = percent + "%"
    fill.classList.remove("medium", "low")

    if (percent <= 25) {
        fill.classList.add("low")
    } else if (percent <= 50) {
        fill.classList.add("medium")
    }

    fighter.querySelector(".hptext").textContent = "HP " + hp + " / " + maxHp
}

const takeDamage = (fighter, damage) => {
    let newHp = Number(fighter.dataset.hp) - damage
    if (newHp < 0) {
        newHp = 0
    }
    fighter.dataset.hp = newHp
    updateHealthBar(fighter)
}

const updatePokemonCard = (fighter, pokemonData) => {
    const name = pokemonData.species.name
    const picture = pokemonData.sprites.front_default
    const type = pokemonData.types[0].type.name

    fighter.querySelector("h3").textContent = type
    fighter.querySelector("h2").textContent = name
    fighter.querySelector("img").src = picture
    fighter.querySelector("img").alt = name
    fighter.querySelector(".pokemon").className = "pokemon " + type

    // stats: 0 = hp, 1 = attack, 2 = defense
    fighter.dataset.maxHp = pokemonData.stats[0].base_stat
    fighter.dataset.hp = pokemonData.stats[0].base_stat
    fighter.dataset.attack = pokemonData.stats[1].base_stat
    fighter.dataset.defense = pokemonData.stats[2].base_stat

    fighter.querySelector(".pokecard").classList.remove("fainted", "hit")
    updateHealthBar(fighter)
}

const updateButtons = () => {
    fighters.forEach((fighter, index) => {
        const button = fighter.querySelector(".attackbtn")
        button.disabled = gameOver || busy || index !== turn
    })
}

const calculateDamage = (attacker, defender) => {
    const attack = Number(attacker.dataset.attack)
    const defense = Number(defender.dataset.defense)
    const random = 0.85 + Math.random() * 0.3
    const damage = Math.round((attack / defense) * 20 * random)
    return Math.max(1, damage)
}

const attack = (index) => {
    if (gameOver || busy || index !== turn) {
        return
    }

    busy = true
    updateButtons()

    const attacker = fighters[index]
    const defender = fighters[1 - index]
    const damage = calculateDamage(attacker, defender)
    const attackerName = attacker.querySelector("h2").textContent
    const defenderName = defender.querySelector("h2").textContent

    takeDamage(defender, damage)
    message.textContent = attackerName + " attacks for " + damage + " damage!"

    const card = defender.querySelector(".pokecard")
    card.classList.remove("hit")
    void card.offsetWidth
    card.classList.add("hit")

    if (Number(defender.dataset.hp) === 0) {
        card.classList.add("fainted")
        message.textContent = defenderName + " fainted! " + attackerName + " wins!"
        gameOver = true
        busy = false
        updateButtons()
        newBattleBtn.style.display = "block"
        return
    }

    setTimeout(() => {
        turn = 1 - turn
        busy = false
        message.textContent = fighters[turn].querySelector("h2").textContent + "'s turn"
        updateButtons()
    }, 1000)
}

const startBattle = () => {
    gameOver = true
    busy = false
    newBattleBtn.style.display = "none"
    message.textContent = "Loading..."
    updateButtons()

    const requests = []
    fighters.forEach((fighter) => {
        const request = fetchPokemonData(getRandomPokemonId()).then((pokemonData) => {
            updatePokemonCard(fighter, pokemonData)
        })
        requests.push(request)
    })

    Promise.all(requests)
        .then(() => {
            turn = 0
            gameOver = false
            message.textContent = fighters[turn].querySelector("h2").textContent + "'s turn"
            updateButtons()
        })
        .catch((error) => {
            console.log("something went wrong:", error.message)
            message.textContent = "Could not load the Pokémon, try again"
            newBattleBtn.style.display = "block"
        })
}

fighters.forEach((fighter, index) => {
    fighter.querySelector(".attackbtn").addEventListener("click", () => {
        attack(index)
    })
})

newBattleBtn.addEventListener("click", startBattle)

startBattle()