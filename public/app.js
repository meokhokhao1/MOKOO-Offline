
const menuItems = [
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên trứng", price: 35000 },
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên Dương Châu", price: 40000 },
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên gà xé", price: 40000 },
  { category: "CƠM & MÌ XÀO", name: "Mì xào trứng", price: 35000 },
  { category: "CƠM & MÌ XÀO", name: "Mì xào bò", price: 40000 },
  { category: "CƠM & MÌ XÀO", name: "Mì xào hải sản", price: 40000 },
  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai mỡ lắc phô mai", price: 25000 },
  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai lang lắc phô mai", price: 25000 },
  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai tây lắc phô mai", price: 25000 },
  { category: "THỨC UỐNG", name: "Trà sữa truyền thống", price: 25000 },
  { category: "THỨC UỐNG", name: "Trà sữa Thái xanh", price: 25000 },
  { category: "THỨC UỐNG", name: "Trà sữa Ô long", price: 25000 },
  { category: "THỨC UỐNG", name: "Nước ngọt (lon)", price: 15000 },
  { category: "THỨC UỐNG", name: "Nước suối", price: 10000 }
];

let cart = {};
let orders = JSON.parse(localStorage.getItem("mokoo_orders") || "[]");

const money = n => n.toLocaleString("vi-VN") + "đ";
const save = () => localStorage.setItem("mokoo_orders", JSON.stringify(orders));

function renderMenu() {
  const menu = document.getElementById("menu");
  menu.innerHTML = "";

  let categories = [...new Set(menuItems.map(x => x.category))];

  categories.forEach(category => {
    const heading = document.createElement("h3");
    heading.textContent = category;
    menu.appendChild(heading);

    menuItems.filter(x => x.category === category).forEach(item => {
      const div = document.createElement("div");
      div.className = "item";

      const info = document.createElement("div");
      const name = document.createElement("b");
      name.textContent = item.name;
      const price = document.createElement("div");
      price.className = "price";
      price.textContent = money(item.price);
      info.append(name, price);

      const button = document.createElement("button");
      button.textContent = "Thêm";
      button.onclick = () => {
        cart[item.name] = (cart[item.name] || 0) + 1;
        renderCart();
      };

      div.append(info, button);
      menu.appendChild(div);
    });
  });
}

function renderCart() {
  const area = document.getElementById("cart");
  area.innerHTML = "";
  let total = 0;

  Object.entries(cart).forEach(([name, qty]) => {
    const item = menuItems.find(x => x.name === name);
    if (!item || qty <= 0) return;

    total += item.price * qty;

    const row = document.createElement("div");
    row.className = "item";

    const info = document.createElement("span");
    info.textContent = `${name} × ${qty} — ${money(item.price * qty)}`;

    const controls = document.createElement("div");
    controls.className = "qty";

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.onclick = () => {
      cart[name]--;
      if (cart[name] <= 0) delete cart[name];
      renderCart();
    };

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => {
      cart[name]++;
      renderCart();
    };

    controls.append(minus, plus);
    row.append(info, controls);
    area.appendChild(row);
  });

  if (!Object.keys(cart).length) area.textContent = "Chưa có món";
  document.getElementById("total").textContent = money(total);
}

function renderOrders() {
  const area = document.getElementById("orderList");
  area.innerHTML = "";

  orders.slice().reverse().forEach(order => {
    const box = document.createElement("div");
    box.className = "panel";

    const title = document.createElement("b");
    title.textContent = `Đơn #${order.id} — ${order.customer || "Khách lẻ"}`;

    const detail = document.createElement("p");
    detail.textContent = order.items.map(x => `${x.name} x ${x.qty}`).join(", ");

    const total = document.createElement("p");
    total.textContent = `Tổng: ${money(order.total)} — ${order.status}`;

    const button = document.createElement("button");
    button.textContent = order.status === "Hoàn thành" ? "Đã hoàn thành" : "Hoàn thành đơn";
    button.disabled = order.status === "Hoàn thành";
    button.onclick = () => {
      order.status = "Hoàn thành";
      save();
      renderOrders();
      renderKitchen();
      renderReport();
    };

    box.append(title, detail, total, button);
    area.appendChild(box);
  });

  if (!orders.length) area.textContent = "Chưa có đơn hàng";
}

function renderKitchen() {
  const area = document.getElementById("kitchenList");
  area.innerHTML = "";

  orders.filter(x => x.status === "Chờ chế biến").slice().reverse().forEach(order => {
    const box = document.createElement("div");
    box.className = "panel";

    const title = document.createElement("b");
    title.textContent = `Đơn #${order.id} — ${order.customer || "Khách lẻ"}`;

    const detail = document.createElement("p");
    detail.textContent = order.items.map(x => `${x.name} x ${x.qty}`).join(", ");

    box.append(title, detail);
    area.appendChild(box);
  });

  if (!area.children.length) area.textContent = "Không có đơn chờ chế biến";
}

function renderReport() {
  const completed = orders.filter(x => x.status === "Hoàn thành");
  const revenue = completed.reduce((sum, x) => sum + x.total, 0);

  document.getElementById("revenue").textContent = money(revenue);
  document.getElementById("count").textContent = `${completed.length} đơn đã hoàn thành`;
}

document.getElementById("checkout").onclick = () => {
  const items = Object.entries(cart).map(([name, qty]) => {
    const item = menuItems.find(x => x.name === name);
    return { name, qty, price: item.price };
  });

  if (!items.length) {
    alert("Bạn chưa chọn món.");
    return;
  }

  const total = items.reduce((sum, x) => sum + x.price * x.qty, 0);

  orders.push({
    id: Date.now(),
    customer: document.getElementById("customer").value.trim(),
    items,
    total,
    status: "Chờ chế biến",
    createdAt: new Date().toISOString()
  });

  save();
  cart = {};
  document.getElementById("customer").value = "";
  renderCart();
  renderOrders();
  renderKitchen();
  renderReport();
  alert("Đã lưu đơn hàng.");
};

document.querySelectorAll("[data-page]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-page]").forEach(x => x.classList.remove("active"));
    document.querySelectorAll(".page").forEach(x => x.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.page).classList.add("active");
  };
});

document.getElementById("backup").onclick = () => {
  const blob = new Blob(
    [JSON.stringify(orders, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "MOKOO-backup.json";
  a.click();
  URL.revokeObjectURL(url);
};

renderMenu();
renderCart();
renderOrders();
renderKitchen();
renderReport();
