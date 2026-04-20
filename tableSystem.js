// 🚀 МОМЕНТАЛЬНАЯ ОТПРАВКА С UI
function sendOrder() {

  let waiter = document.getElementById("waiter").value;
  let table = document.getElementById("table").value;

  let orderText = "";
  let total = 0;

  for (let item in cart) {
    let { qty, price } = cart[item];
    total += qty * price;
    orderText += `${qty} x ${item}\n`;
  }

  if (total === 0) {
    alert("❌ Корзина пустая");
    return;
  }

  // ⚡ МГНОВЕННЫЙ POPUP
  showPopup(`
Официант: ${waiter}
${table}
Заказ:
${orderText}

💰 ИТОГО: ${total.toLocaleString()} сум`);

  resetAll();

  // ⚡ ОТПРАВКА В ФОНЕ
  fetch(CONFIG.API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain"
    },
    body: JSON.stringify({
      waiter,
      table,
      order: orderText,
      total,
      action: "ADD"
    })
  })
  .then(res => res.text())
  .then(text => {
    try {
      let data = JSON.parse(text);

      // ❌ ЕСЛИ СТОЛ ЗАНЯТ
      if (data.error === "TABLE_BUSY") {
        showPopup(`❌ Стол уже занят официантом: ${data.waiter}`);
      }

    } catch (e) {
      console.log("Ответ не JSON");
    }
  })
  .catch(err => {
    console.error(err);
    showPopup("❌ Ошибка сервера");
  });
}



// 🔴 ЗАКРЫТИЕ СТОЛА
function closeTable() {

  let waiter = document.getElementById("waiter").value;
  let table = document.getElementById("table").value;

  fetch(CONFIG.API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain"
    },
    body: JSON.stringify({
      waiter,
      table,
      action: "CLOSE"
    })
  })
  .then(res => res.text())
  .then(text => {
    let data = JSON.parse(text);

    if (data.error === "NOT_YOURS") {
      showPopup(`❌ Этот стол обслуживает: ${data.waiter}`);
      return;
    }

    showPopup(`🔴 ЗАКАЗ ЗАКРЫТ

Официант: ${waiter}
Столик: ${table}

💰 ИТОГО: ${data.total.toLocaleString()} сум`);
  })
  .catch(err => {
    console.error(err);
    showPopup("❌ Ошибка закрытия");
  });
}