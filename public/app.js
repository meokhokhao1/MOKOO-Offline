
const menuItems = [
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên trứng", price: 35000, icon: "🍳" },
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên Dương Châu", price: 40000, icon: "🍚" },
  { category: "CƠM & MÌ XÀO", name: "Cơm chiên gà xé", price: 40000, icon: "🍗" },
  { category: "CƠM & MÌ XÀO", name: "Mì xào trứng", price: 35000, icon: "🍜" },
  { category: "CƠM & MÌ XÀO", name: "Mì xào bò", price: 40000, icon: "🥩" },
  { category: "CƠM & MÌ XÀO", name: "Mì xào hải sản", price: 40000, icon: "🦐" },

  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai mỡ lắc phô mai", price: 25000, icon: "🍟" },
  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai lang lắc phô mai", price: 25000, icon: "🍠" },
  { category: "ĐỒ ĂN VẶT LẮC PHÔ MAI", name: "Khoai tây lắc phô mai", price: 25000, icon: "🥔" },

  { category: "THỨC UỐNG", name: "Trà sữa truyền thống", price: 25000, icon: "🧋" },
  { category: "THỨC UỐNG", name: "Trà sữa Thái xanh", price: 25000, icon: "🍵" },
  { category: "THỨC UỐNG", name: "Trà sữa Ô long", price: 25000, icon: "🥤" },
  { category: "THỨC UỐNG", name: "Nước ngọt (lon)", price: 15000, icon: "🥫" },
  { category: "THỨC UỐNG", name: "Nước suối", price: 10000, icon: "💧" }
];

const STORAGE_KEY = "mokoo_orders";
// CẤU HÌNH ĐỒNG BỘ MOKOO
const MOKOO_SERVER_URL =
  "https://script.google.com/macros/s/AKfycbx8RsS67NCOV4UTQdxZHDsDAUDcz565u2AuW2Sr3JQ-jEv_ab9TPCnevGYe4kPtw9pupQ/exec";

// Điền mã đồng bộ tại thiết bị của bạn.
// Không gửi mã này trong cuộc trò chuyện.
const MOKOO_SYNC_TOKEN = "THAY_MA_DONG_BO_TAI_DAY";

const SYNC_STORAGE_KEY = "mokoo_sync_pending";
let syncTimer = null;

let syncInProgress = false;

// Kiểm tra xem có kết nối Internet hay không.
function isOnline() {
  return navigator.onLine;
}

// Ghi nhận trạng thái đồng bộ.
function setSyncStatus(message) {
  const element = document.getElementById("syncStatus");
  if (element) element.textContent = message;
}

// Đánh dấu dữ liệu cần đồng bộ.
function markSyncPending() {
  localStorage.setItem(SYNC_STORAGE_KEY, "yes");
}

// Gửi dữ liệu lên máy chủ.
async function syncOrders() {
  if (!isOnline()) {
    markSyncPending();
    setSyncStatus("Đang chờ Internet");
    return;
  }

  if (syncInProgress) return;

  syncInProgress = true;
  setSyncStatus("Đang đồng bộ...");

  try {
    const response = await fetch(MOKOO_SERVER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        token: MOKOO_SYNC_TOKEN,
        orders: orders
      }),
      redirect: "follow"
    });

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || "Máy chủ từ chối dữ liệu");
    }

    localStorage.removeItem(SYNC_STORAGE_KEY);
    setSyncStatus("Đã đồng bộ");

    showToast("Đồng bộ MOKOO thành công");

  } catch (error) {
    markSyncPending();
    setSyncStatus("Chưa đồng bộ");
    console.error("MOKOO Sync Error:", error);

  } finally {
    syncInProgress = false;
  }
}

// Chờ một chút sau khi thay đổi dữ liệu rồi mới đồng bộ.
function scheduleSync() {
  markSyncPending();

  clearTimeout(syncTimer);

  syncTimer = setTimeout(() => {
    syncOrders();
  }, 1500);
}

// Tự đồng bộ khi điện thoại có Internet trở lại.
window.addEventListener("online", () => {
  setSyncStatus("Đang kết nối...");
  syncOrders();
});

window.addEventListener("offline", () => {
  markSyncPending();
  setSyncStatus("Đang ngoại tuyến");
});

// Thử đồng bộ lại khi mở ứng dụng.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && localStorage.getItem(SYNC_STORAGE_KEY) === "yes") {
    syncOrders();
  }
});


let cart = {};
let activeCategory = "Tất cả";
let orders = loadOrders();

function loadOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function money(value) {
  return Number(value || 0).toLocaleString("vi-VN") + "đ";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

let toastTimer;

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function renderCategories() {
  const area = document.getElementById("categories");
  const categories = ["Tất cả", ...new Set(menuItems.map(item => item.category))];

  area.innerHTML = categories.map(category => `
    <button class="category-btn ${activeCategory === category ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("");

  area.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderMenu();
    });
  });
}

function renderMenu() {
  const area = document.getElementById("menu");
  const keyword = document.getElementById("search").value.trim().toLowerCase();

  const filtered = menuItems.filter(item => {
    const matchCategory =
      activeCategory === "Tất cả" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  if (!filtered.length) {
    area.innerHTML = `
      <div class="empty" style="grid-column:1/-1">
        <div class="empty-icon">🔎</div>
        Không tìm thấy món ăn.
      </div>`;
    return;
  }

  area.innerHTML = filtered.map((item, index) => `
    <div class="food-card" style="animation-delay:${Math.min(index * 35, 250)}ms">
      <div class="food-icon">${item.icon}</div>
      <div class="food-name">${escapeHTML(item.name)}</div>
      <div class="food-bottom">
        <span class="food-price">${money(item.price)}</span>
        <button class="add-btn" data-add="${escapeHTML(item.name)}"
          aria-label="Thêm ${escapeHTML(item.name)}">+</button>
      </div>
    </div>
  `).join("");

  area.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.add);
    });
  });
}

function addToCart(name) {
  cart[name] = (cart[name] || 0) + 1;
  renderCart();
  showToast("Đã thêm " + name + " vào giỏ");
}

function changeQuantity(name, amount) {
  cart[name] = (cart[name] || 0) + amount;

  if (cart[name] <= 0) {
    delete cart[name];
  }

  renderCart();
}

function getCartTotal() {
  return Object.entries(cart).reduce((sum, [name, quantity]) => {
    const item = menuItems.find(product => product.name === name);
    return sum + (item ? item.price * quantity : 0);
  }, 0);
}

function renderCart() {
  const area = document.getElementById("cart");
  const entries = Object.entries(cart);

  if (!entries.length) {
    area.innerHTML = `
      <div class="empty">
        <div class="empty-icon">🛒</div>
        Chưa có món nào trong giỏ hàng.
      </div>`;
  } else {
    area.innerHTML = entries.map(([name, quantity]) => {
      const item = menuItems.find(product => product.name === name);
      if (!item) return "";

      return `
        <div class="cart-row">
          <div>
            <div class="cart-name">${escapeHTML(name)}</div>
            <div class="cart-price">${money(item.price)} × ${quantity}</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-minus="${escapeHTML(name)}">−</button>
            <span class="qty-number">${quantity}</span>
            <button class="qty-btn" data-plus="${escapeHTML(name)}">+</button>
          </div>
        </div>`;
    }).join("");
  }

  area.querySelectorAll("[data-minus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(button.dataset.minus, -1);
    });
  });

  area.querySelectorAll("[data-plus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(button.dataset.plus, 1);
    });
  });

  document.getElementById("total").textContent = money(getCartTotal());
}

function createOrderCard(order) {
  const box = document.createElement("div");
  box.className = "panel";

  const customer = document.createElement("div");
  customer.className = "panel-title";
  customer.textContent =
    `Đơn #${order.id} · ${order.customer || "Khách lẻ"}`;

  const status = document.createElement("span");
  status.className =
    "status" + (order.status === "Hoàn thành" ? " done" : "");
  status.textContent = order.status;

  const details = document.createElement("div");
  details.style.fontSize = "13px";
  details.style.lineHeight = "1.8";
  details.textContent = (order.items || [])
    .map(item => `${item.name} × ${item.qty}`)
    .join(", ");

  const total = document.createElement("p");
  total.style.fontWeight = "800";
  total.textContent = "Tổng tiền: " + money(order.total);

  const actions = document.createElement("div");

  if (order.status !== "Hoàn thành") {
    const done = document.createElement("button");
    done.className = "small-btn";
    done.textContent = "✓ Hoàn thành";
    done.onclick = () => completeOrder(order.id);
    actions.appendChild(done);
  }

  const remove = document.createElement("button");
  remove.className = "small-btn delete-one";
  remove.textContent = "Xóa đơn";
  remove.style.marginLeft = "7px";
  remove.onclick = () => deleteOneOrder(order.id);
  actions.appendChild(remove);

  box.append(customer, status, details, total, actions);
  return box;
}

function renderOrders() {
  const area = document.getElementById("orderList");
  area.innerHTML = "";

  const sorted = [...orders].reverse();

  if (!sorted.length) {
    area.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📋</div>
        Chưa có đơn hàng nào.
      </div>`;
    return;
  }

  sorted.forEach(order => area.appendChild(createOrderCard(order)));
}

function renderKitchen() {
  const area = document.getElementById("kitchenList");
  area.innerHTML = "";

  const pending = orders
    .filter(order => order.status === "Chờ chế biến")
    .reverse();

  if (!pending.length) {
    area.innerHTML = `
      <div class="empty">
        <div class="empty-icon">🍳</div>
        Không có đơn đang chờ chế biến.
      </div>`;
    return;
  }

  pending.forEach(order => area.appendChild(createOrderCard(order)));
}

function renderReport() {
  const completed = orders.filter(order => order.status === "Hoàn thành");
  const pending = orders.filter(order => order.status === "Chờ chế biến");

  const revenue = completed.reduce(
    (sum, order) => sum + Number(order.total || 0), 0
  );

  document.getElementById("revenue").textContent = money(revenue);
  document.getElementById("count").textContent = completed.length;
  document.getElementById("pending").textContent = pending.length;
  document.getElementById("allCount").textContent = orders.length;
}


function refreshAll() {
  saveOrders();
  renderOrders();
  renderKitchen();
  renderReport();
  scheduleSync();
}

function completeOrder(id) {
  const order = orders.find(item => item.id === id);
  if (!order) return;

  order.status = "Hoàn thành";
  refreshAll();
  showToast("Đơn hàng đã hoàn thành");
}

function deleteOneOrder(id) {
  if (!confirm("Bạn có chắc chắn muốn xóa đơn hàng này?")) return;

  orders = orders.filter(order => order.id !== id);
  refreshAll();
  showToast("Đã xóa đơn hàng");
}

document.getElementById("checkout").addEventListener("click", () => {
  const items = Object.entries(cart).map(([name, qty]) => {
    const item = menuItems.find(product => product.name === name);
    return {
      name,
      qty,
      price: item.price
    };
  });

  if (!items.length) {
    showToast("Bạn chưa chọn món");
    return;
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.qty, 0
  );

  const order = {
    id: Date.now(),
    customer: document.getElementById("customer").value.trim(),
    items,
    total,
    status: "Chờ chế biến",
    createdAt: new Date().toISOString()
  };

    orders.push(order);

  try {
    saveOrders();
  } catch (error) {
    orders.pop();
    alert("Không thể lưu đơn hàng. Hãy kiểm tra dung lượng lưu trữ.");
    return;
  }

  scheduleSync();

  cart = {};
  document.getElementById("customer").value = "";

  renderCart();
  renderOrders();
  renderKitchen();
  renderReport();

  showToast("✓ Đã lưu đơn hàng thành công");
});

document.getElementById("search").addEventListener("input", renderMenu);

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    document.querySelectorAll(".nav-btn").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    document.querySelectorAll(".page").forEach(section => {
      section.classList.toggle("active", section.id === page);
    });

    if (page === "orders") renderOrders();
    if (page === "kitchen") renderKitchen();
    if (page === "report") renderReport();

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Sao lưu dữ liệu
document.getElementById("backup").addEventListener("click", () => {
  const data = {
    app: "MOKOO Offline",
    version: 1,
    exportedAt: new Date().toISOString(),
    orders
  };

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "MOKOO-backup-" +
    new Date().toISOString().slice(0, 10) + ".json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Đã tạo bản sao lưu");
});

// Khôi phục dữ liệu
document.getElementById("restore").addEventListener("click", () => {
  document.getElementById("restoreFile").click();
});

document.getElementById("restoreFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    const importedOrders = Array.isArray(data) ? data : data.orders;

    if (!Array.isArray(importedOrders)) {
      throw new Error("File không đúng định dạng");
    }

    const valid = importedOrders.every(order =>
      order &&
      Array.isArray(order.items) &&
      typeof order.total === "number" &&
      ["Chờ chế biến", "Hoàn thành"].includes(order.status)
    );

    if (!valid) throw new Error("Dữ liệu trong file không hợp lệ");

    if (!confirm("Khôi phục sẽ thay thế toàn bộ đơn hàng hiện tại. Bạn có muốn tiếp tục?")) {
      event.target.value = "";
      return;
    }

    orders = importedOrders;
    refreshAll();
    showToast("Đã khôi phục dữ liệu");
  } catch (error) {
    alert("Không thể khôi phục: " + error.message);
  }

  event.target.value = "";
});

// Xóa toàn bộ đơn hàng
document.getElementById("deleteOrders").addEventListener("click", () => {
  if (!confirm("Xóa toàn bộ đơn hàng? Thao tác này không thể tự hoàn tác.")) return;

  orders = [];
  refreshAll();
  showToast("Đã xóa toàn bộ đơn hàng");
});

// Xóa các đơn đã hoàn thành
document.getElementById("deleteRevenue").addEventListener("click", () => {
  if (!confirm("Xóa tất cả đơn hàng đã hoàn thành và dữ liệu doanh thu tương ứng?")) return;

  orders = orders.filter(order => order.status !== "Hoàn thành");
  refreshAll();
  showToast("Đã xóa các đơn hoàn thành");
});

// Xóa toàn bộ dữ liệu
document.getElementById("deleteAll").addEventListener("click", () => {
  if (!confirm("CẢNH BÁO: Bạn muốn xóa toàn bộ dữ liệu MOKOO?")) return;

  if (!confirm("Xác nhận lần cuối. Hãy chắc chắn bạn đã sao lưu dữ liệu cần giữ.")) return;

  orders = [];
  cart = {};
  document.getElementById("customer").value = "";

  refreshAll();
  renderCart();
  showToast("Đã xóa toàn bộ dữ liệu");
});

// Khởi động ứng dụng
renderCategories();
renderMenu();
renderCart();
renderOrders();
renderKitchen();
renderReport();
if (navigator.onLine) {
  scheduleSync();
} else {
  setSyncStatus("Đang ngoại tuyến");
}
