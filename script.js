const products = [
    {
        id: 1,
        name: "Violão Acústico Classic",
        category: "cordas",
        price: 499.90,
        image: "assets/violao.webp"
    },
    {
        id: 2,
        name: "Guitarra Electric Pro",
        category: "cordas",
        price: 1299.90,
        image: "assets/guitarra.webp"
    },
    {
        id: 3,
        name: "Microfone Studio",
        category: "audio",
        price: 349.90,
        image: "assets/microfone.webp"
    },
    {
        id: 4,
        name: "Teclado Digital",
        category: "teclas",
        price: 1899.90,
        image: "assets/teclado.webp"
    },
    {
        id: 5,
        name: "Fone de Estúdio",
        category: "audio",
        price: 249.90,
        image: "assets/fone.webp"
    },
    {
        id: 6,
        name: "Cabo Musical Premium",
        category: "acessorios",
        price: 59.90,
        image: "assets/cabo.webp"
    }
];

const formatPrice = value => 
    value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

let cart = [];

try {
    const saved = JSON.parse(
        localStorage.getItem("onyx-cart") || "[]"
    );

    if (Array.isArray(saved)) {
        cart = saved.filter(item =>
            products.some(p => p.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 99
        );
    }
} catch {
    cart = [];
}

const grid = document.getElementById("product-grid");
document.addEventListener("input", event => {
  if (event.target.id !== "busca-produtos") return;

  renderProducts();
});
function renderProducts() {

    if (!grid) return;

    const category = new URLSearchParams(
        window.location.search
    ).get("categoria");

    const isHome = 
        !window.location.pathname.endsWith("produtos.html");

   const busca = document.getElementById("busca-produtos");

const normalizarBusca = texto =>
  String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

const termo = busca
  ? normalizarBusca(busca.value.trim())
  : "";

const produtosFiltrados = products.filter(p => {
  const correspondeCategoria =
    !category || p.category === category;

  const correspondeBusca =
  normalizarBusca(p.name).includes(termo);

  return correspondeCategoria && correspondeBusca;
});

const list = isHome && !category && !termo
  ? produtosFiltrados.slice(0, 4)
  : produtosFiltrados;

    grid.innerHTML = "";

    if (!list.length) {
        grid.textContent = "Nenhum produto encontrado.";
        return;
    }

    list.forEach(product => {

        const card = document.createElement("article");

        card.className = "product-card";

        card.innerHTML = `

            <img
                src="${product.image}"
                alt="${product.name}"
                class="product-image"
                loading="lazy"
            >

            <div class="product-info">

                <h3>${product.name}</h3>

                <span class="product-price">
                    ${formatPrice(product.price)}
                </span>

                <button
                    class="add-button"
                    data-id="${product.id}"
                >
                    Adicionar ao carrinho
                </button>

            </div>
        `;

        const img = card.querySelector("img");

        img.addEventListener("error", () => {
            const placeholder =
                document.createElement("div");

            placeholder.className = "product-image";
            placeholder.textContent = "Imagem em breve";
            placeholder.style.display = "grid";
            placeholder.style.placeItems = "center";

            img.replaceWith(placeholder);
        });

        card.querySelector("button")
            .addEventListener("click", () => {
                addToCart(product.id);
            });

        grid.appendChild(card);
    });
}

function addToCart(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {

        if (existing.quantity >= 99) return;

        existing.quantity++;

    } else {

        cart.push({
            id: product.id,
            quantity: 1
        });
    }

    updateCart();
    openCart();
}

function removeFromCart(id) {

    cart = cart.filter(item => item.id !== id);

    updateCart();
}

function changeQuantity(id, amount) {

    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    item.quantity = Math.min(item.quantity, 99);

    updateCart();
}

function updateCart() {

    let total = 0;
    let quantity = 0;

    const cartItems =
        document.getElementById("cart-items");

    if (cartItems) cartItems.innerHTML = "";

    cart.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        if (!product) return;

        total += product.price * item.quantity;
        quantity += item.quantity;

        if (!cartItems) return;

        const row = document.createElement("div");

        row.className = "cart-item";

        row.innerHTML = `

            <h3>${product.name}</h3>

            <p>${formatPrice(product.price)}</p>

            <div style="display:flex;gap:12px;align-items:center;margin:12px 0">

                <button class="secondary-button minus"
                    aria-label="Diminuir quantidade">−</button>

                <span>${item.quantity}</span>

                <button class="secondary-button plus"
                    aria-label="Aumentar quantidade">+</button>

            </div>

            <button class="secondary-button remove">
                Remover
            </button>
        `;

        row.querySelector(".minus").onclick =
            () => changeQuantity(item.id, -1);

        row.querySelector(".plus").onclick =
            () => changeQuantity(item.id, 1);

        row.querySelector(".remove").onclick =
            () => removeFromCart(item.id);

        cartItems.appendChild(row);
    });

    if (cartItems && !cart.length) {
        cartItems.textContent =
            "Seu carrinho está vazio.";
    }

    const cartCount =
        document.getElementById("cart-count");

    const cartTotal =
        document.getElementById("cart-total");

    if (cartCount) cartCount.textContent = quantity;

    if (cartTotal) {
        cartTotal.textContent = formatPrice(total);
    }
const painelCarrinho = document.getElementById("cart-panel");

if (painelCarrinho && !document.getElementById("demo-checkout")) {
  const botao = document.createElement("button");

  botao.id = "demo-checkout";
  botao.type = "button";
  botao.className = "secondary-button";
  botao.textContent = "Simular finalização";
  botao.style.marginTop = "24px";

  botao.addEventListener("click", () => {
    alert(
      "Esta é uma demonstração da Onyx Music. " +
      "Nenhuma compra ou cobrança será realizada."
    );
  });

  painelCarrinho.appendChild(botao);
}

const botaoDemo = document.getElementById("demo-checkout");

if (botaoDemo) {
  botaoDemo.disabled = quantity === 0;
}
    try {
        localStorage.setItem(
            "onyx-cart",
            JSON.stringify(cart)
        );
    } catch {
        // O carrinho continua funcionando na sessão.
    }
}

function openCart() {

    const panel = document.getElementById("cart-panel");

    if (panel) {
        panel.hidden = false;
        document.getElementById("close-cart")?.focus();
    }
}

function closeCart() {

    const panel = document.getElementById("cart-panel");

    if (panel) {
        panel.hidden = true;
        document.getElementById("cart-button")?.focus();
    }
}

document.getElementById("cart-button")
    ?.addEventListener("click", openCart);

document.getElementById("close-cart")
    ?.addEventListener("click", closeCart);

const menuButton =
    document.getElementById("menu-button");

const navigation =
    document.getElementById("navigation");

menuButton?.addEventListener("click", () => {

    const opened = navigation?.classList.toggle("open");

    menuButton.setAttribute(
        "aria-expanded",
        String(Boolean(opened))
    );
});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeCart();

        navigation?.classList.remove("open");

        menuButton?.setAttribute(
            "aria-expanded", "false"
        );
    }
});

renderProducts();
updateCart();
