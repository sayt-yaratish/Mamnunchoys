let cart = {};

function changeQty(btn, delta) {
  let card = btn.closest(".card");
  let name = card.dataset.name;
  let price = +card.dataset.price;
  let span = card.querySelector("span");

  let qty = +span.innerText + delta;
  if (qty < 0) qty = 0;

  span.innerText = qty;

  if (qty === 0) {
    delete cart[name];
  } else {
    cart[name] = { qty, price };
  }

  updateCart();
}

function updateCart() {
  let list = document.getElementById("orderList");
  let total = 0;

  list.innerHTML = "";

  for (let item in cart) {
    let { qty, price } = cart[item];
    total += qty * price;

    list.innerHTML += `<p>${qty} x ${item}</p>`;
  }

  document.getElementById("total").innerText =
    "Итого: " + total.toLocaleString() + " сум";
}

function clearCart() {
  cart = {};
  document.querySelectorAll(".card span").forEach(s => s.innerText = 0);
  updateCart();
}

function sendOrder() {
  let waiter = document.getElementById("waiter").value;
  let table = document.getElementById("table").value;

  let text = `НОВЫЙ ЗАКАЗ\n\nОбслуживал: ${waiter}\nСтолик: ${table}\nЗаказ:\n`;

  let total = 0;

  for (let item in cart) {
    let { qty, price } = cart[item];
    total += qty * price;
    text += `${qty} x ${item}\n`;
  }

  text += `\nИТОГО: ${total.toLocaleString()} сум`;

  if (total === 0) {
    alert("Корзина пустая!");
    return;
  }

  // 🔴 ВСТАВЬ СЮДА СВОИ ДАННЫЕ
 

  fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: text
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log(data);

    if (data.ok) {
      showPopup(text);
      resetAll();
    } else {
      alert("❌ Ошибка Telegram");
    }
  })
  .catch(err => {
    console.error(err);
    alert("❌ Ошибка сети");
  });
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.waiter,
    data.table,
    data.order,
    data.total
  ]);

  return ContentService.createTextOutput("OK");
}

let lastTouch = 0;

document.addEventListener("touchend", function (e) {
  let now = new Date().getTime();
  if (now - lastTouch <= 100) {
    e.preventDefault();
  }
  lastTouch = now;
}, false);

///////////////sdsd///////
document.querySelectorAll(".controls button").forEach(btn => {

  const action = (e) => {
    e.preventDefault();

    let delta = btn.classList.contains("plus") ? 1 : -1;
    changeQty(btn, delta);

    // вибрация
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }

    // анимация
    btn.classList.add("active");
    setTimeout(() => btn.classList.remove("active"), 100);
  };

  btn.addEventListener("touchstart", action, { passive: false });
  btn.addEventListener("click", action);
});

///////// после отправки очистка /////////
function resetAll() {
  // очищаем объект корзины
  cart = {};

  // обнуляем ВСЕ количества на карточках
  document.querySelectorAll(".card").forEach(card => {
    card.querySelector("span").innerText = 0;
  });

  // очищаем список заказа
  document.getElementById("orderList").innerHTML = "";

  // обнуляем сумму
  document.getElementById("total").innerText = "Итого: 0 сум";
}

////popop////////
function showPopup(text) {
  document.getElementById("popupText").innerText = text;
  document.getElementById("popup").classList.remove("hidden");
}

function closePopup() {
  document.getElementById("popup").classList.add("hidden");
}