const app = document.getElementById("app");
const toastNode = document.getElementById("toast");

const ORDER_NUMBER = "SW-7318-4062"; // 固定道具订单号：不包含日期或时间字段

const state = {
  screen: "checkout",
  selectedCard: "3417",
  attemptCount: 0,
  isProcessing: false
};

const routeStack = ["checkout"];

const cards = [
  {
    tail: "3417",
    bank: "海川银行",
    fullName: "海川银行储蓄卡",
    color: "coral",
    type: "借记卡"
  },
  {
    tail: "6208",
    bank: "青禾银行",
    fullName: "青禾银行储蓄卡",
    color: "blue",
    type: "借记卡"
  }
];

const transactions = [
  { name: "房车加油", detail: "约3000公里行程，多次柴油加注；含驻车发电机用油，按各站小票累计。", amount: 3362.40, symbol: "油" },
  { name: "房车保养维修", detail: "更换机油、机滤、空滤，并做一次净水管路清洗。", amount: 1250.00, symbol: "保" },
  { name: "房车停车", detail: "营地停靠约10晚，其余为景区、服务区临时停车，部分免费停靠。", amount: 1085.00, symbol: "停" },
  { name: "房车水电加注", detail: "营地接电、扫码补水，以及服务区洗浴和临时用水等零散费用。", amount: 586.50, symbol: "水" },
  { name: "房车洗车", detail: "标准清洗两次，含底盘冲洗和车身外部清洁。", amount: 280.00, symbol: "洗" },
  { name: "高速通行费", detail: "约3000公里行程中约1000公里走高速，其余以国道和景观道路为主。", amount: 1105.60, symbol: "路" },
  { name: "旅途住宿", detail: "大部分时间住车上；遇天气或进城较晚，临时住一次特价房。", amount: 238.00, symbol: "住" },
  { name: "旅途餐饮补给", detail: "分批采购蔬菜、肉类、饮用水、米面调料，多数在房车内做饭。", amount: 1450.30, symbol: "食" },
  { name: "其他餐饮消费", detail: "沿途偶尔下馆子，品尝地方小吃、烧烤和特色餐食。", amount: 765.00, symbol: "餐" },
  { name: "景区门票及体验", detail: "两人游览2—3个收费景区，另含一次温泉或体验项目。", amount: 890.00, symbol: "游" },
  { name: "户外装备及杂项", detail: "补充户外燃气罐、防蚊网、露营折叠水桶和接水软管等用品。", amount: 368.50, symbol: "户" },
  { name: "回母亲家开销", detail: "营养品和水果礼盒约680元，帮补水电燃气费约460元，一家吃饭约480元。", amount: 1620.00, symbol: "家" }
];
const totalExpenses = transactions.reduce((sum, item) => sum + item.amount, 0);
const openingBalance = 13003.60;
const endingBalance = Math.round((openingBalance - totalExpenses) * 100) / 100;
const categoryCount = transactions.length;

const recentTransactions = [
  { name: "邻家优选", detail: "今天", amount: 186.50, symbol: "购" },
  { name: "禾味到家", detail: "今天", amount: 42.80, symbol: "食" },
  { name: "拾物商城", detail: "昨天", amount: 129.90, symbol: "购" }
];

function money(value) {
  return Number(value).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getSelectedCard() {
  return cards.find((card) => card.tail === state.selectedCard) || cards[0];
}

function icon(name, size = 20) {
  const paths = {
    back: '<path d="m15 18-6-6 6-6"/><path d="M9 12h11"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4.8 9A7.5 7.5 0 0 1 18.2 6L20 12"/><path d="M4 17v-5h5"/><path d="M19.2 15A7.5 7.5 0 0 1 5.8 18L4 12"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
    wallet: '<path d="M4 6.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z"/><path d="M3 7V5a2 2 0 0 1 2-2h13"/><path d="M16 13h5"/><circle cx="16" cy="13" r=".8"/>',
    bank: '<path d="m3 9 9-6 9 6"/><path d="M4 10h16"/><path d="M6 10v8m4-8v8m4-8v8m4-8v8"/><path d="M3 20h18"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    home: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
    box: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5"/><path d="M3 8v9l9 5 9-5V8"/><path d="M12 13v9"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`;
}

function topBar(title, subtitle = "", options = {}) {
  return `
    <header class="topbar ${options.tone || ""}">
      <button class="icon-button" data-action="back" aria-label="返回上一页">${icon("back", 21)}</button>
      <div class="topbar-copy">
        <div class="topbar-title">${title}</div>
        ${subtitle ? `<div class="topbar-subtitle">${subtitle}</div>` : ""}
      </div>
      <span class="topbar-spacer" aria-hidden="true"></span>
    </header>
  `;
}

function screenCheckout() {
  return `
    <section class="screen shop-screen">
      ${topBar("确认订单", "拾物商城")}
      <div class="screen-content checkout-content">
        <section class="delivery-card">
          <div class="delivery-icon">${icon("box", 21)}</div>
          <div class="delivery-copy">
            <div class="delivery-heading">
              <strong>配送服务</strong>
              <span class="delivery-free">免运费</span>
            </div>
            <div class="delivery-main">普通配送 · 送货上门</div>
            <div class="delivery-sub">预计 1–3 天送达</div>
          </div>
          ${icon("chevron", 18)}
        </section>

        <section class="shop-card">
          <div class="shop-card-heading">
            <span class="mini-shop-icon">拾</span>
            <strong>拾物家居旗舰店</strong>
            <span class="muted">官方店铺</span>
          </div>
          <div class="product-row">
            <img class="product-photo" src="./assets/product-storage-shelf.jpg" alt="原木色多层家居收纳置物架">
            <div class="product-copy">
              <div class="product-title">简约多层家居收纳置物架</div>
              <div class="product-spec">原木色 · 加厚款</div>
              <div class="product-bottom">
                <strong>¥268.00</strong>
                <span>× 1</span>
              </div>
            </div>
          </div>
          <div class="shipping-row">
            <span>配送方式</span>
            <strong>普通配送 · 免运费</strong>
          </div>
          <div class="shipping-row">
            <span>订单备注</span>
            <span class="muted">选填</span>
          </div>
        </section>

        <section class="summary-card">
          <div class="section-heading">费用明细</div>
          <div class="summary-row"><span>商品金额</span><strong>¥268.00</strong></div>
          <div class="summary-row"><span>运费</span><strong>¥0.00</strong></div>
          <div class="summary-row"><span>优惠</span><strong class="discount">−¥0.00</strong></div>
          <div class="summary-total"><span>实付款</span><strong>¥268.00</strong></div>
        </section>

      </div>

      <footer class="bottom-action shop-bottom">
        <div class="total-block"><span>实付款</span><strong>¥268.00</strong></div>
        <button class="btn btn-orange" data-action="to-cashier">立即付款</button>
      </footer>
    </section>
  `;
}

function screenCashier() {
  const card = getSelectedCard();
  return `
    <section class="screen cashier-screen">
      ${topBar("收银台", "云付支付", { tone: "cashier-topbar" })}
      <div class="screen-content cashier-content">
        <div class="cashier-brand">
          <div class="cloudpay-mark">云</div>
          <div><strong>云付收银台</strong><span>快捷支付服务</span></div>
          </div>

        <section class="cashier-amount">
          <div class="muted">向「拾物商城」付款</div>
          <div class="amount-value"><small>¥</small>268.00</div>
          <div class="cashier-order">订单金额 · 订单号 ${ORDER_NUMBER}</div>
        </section>

        <section class="cashier-method-card">
          <div class="method-card-title"><span>付款方式</span><span class="muted">银行卡快捷支付</span></div>
          <button class="selected-method" data-action="change-method">
            <span class="bank-logo ${card.color}">${card.bank.slice(0, 1)}</span>
            <span class="selected-method-copy">
              <strong>${card.fullName}</strong>
              <small>储蓄卡（尾号 ${card.tail}）</small>
            </span>
            <span class="method-change">更换</span>
            ${icon("chevron", 17)}
          </button>
        </section>

        <section class="security-hint">
          <span class="security-icon">${icon("shield", 18)}</span>
          <span>支付信息加密保护</span>
        </section>
      </div>

      <footer class="bottom-action cashier-bottom">
        <div class="cashier-pay-total"><span>需付款</span><strong>¥268.00</strong></div>
        <button class="btn btn-blue" data-action="confirm-payment" ${state.isProcessing ? "disabled" : ""}>
          ${state.isProcessing ? '<span class="spinner"></span>正在确认…' : "确认付款"}
        </button>
      </footer>
    </section>
  `;
}

function screenFailure() {
  const card = getSelectedCard();
  const firstLine = state.attemptCount <= 1
    ? "当前银行卡余额不足，暂无法完成本次付款。"
    : "更换付款卡后仍未能完成付款，请核对账户余额。";

  return `
    <section class="screen failure-screen">
      ${topBar("支付结果", "云付收银台")}
      <div class="screen-content failure-content">
        <div class="failure-symbol"><span>!</span></div>
        <h1>付款失败</h1>
        <p class="failure-message">${firstLine}</p>

        <section class="failure-order-card">
          <div class="failure-amount">¥268.00</div>
          <div class="failure-merchant">拾物商城 · 订单支付</div>
          <div class="failure-divider"></div>
          <div class="failure-detail-row"><span>付款方式</span><strong>${card.bank}（尾号 ${card.tail}）</strong></div>
          <div class="failure-detail-row"><span>失败原因</span><strong class="failure-reason">银行卡余额不足</strong></div>
        </section>

        <div class="failure-actions">
          <button class="btn btn-blue" data-action="change-method">更换付款方式</button>
          <button class="btn btn-outline" data-action="view-details">查看支付详情</button>
        </div>
        <div class="failure-footnote">${icon("info", 14)} 订单尚未支付成功，不会产生本次扣款</div>
      </div>
    </section>
  `;
}

function screenMethods() {
  return `
    <section class="screen methods-screen">
      ${topBar("选择付款方式", "请选择用于本次付款的银行卡")}
      <div class="screen-content methods-content">
        <div class="method-section-label">已绑定银行卡</div>
        <div class="bank-card-list">
          ${cards.map((card) => `
            <button class="bank-choice ${state.selectedCard === card.tail ? "selected" : ""}" data-action="select-card" data-card="${card.tail}">
              <span class="bank-logo ${card.color}">${card.bank.slice(0, 1)}</span>
              <span class="bank-choice-copy">
                <strong>${card.fullName}</strong>
                <small>${card.type} · 尾号 ${card.tail}</small>
              </span>
              <span class="radio-mark">${state.selectedCard === card.tail ? '<span></span>' : ""}</span>
            </button>
          `).join("")}
        </div>

        <div class="method-tip">
          <span class="tip-icon">${icon("shield", 17)}</span>
          <div><strong>银行卡快捷支付</strong><p>请确认所选银行卡状态及可用余额后重试。</p></div>
        </div>
      </div>
      <footer class="bottom-action">
        <button class="btn btn-blue full-width" data-action="confirm-card">确认使用此卡</button>
      </footer>
    </section>
  `;
}

function screenPaymentDetails() {
  const card = getSelectedCard();
  const isQinghe = card.tail === "6208";
  return `
    <section class="screen details-screen">
      ${topBar("支付详情", "云付收银台")}
      <div class="screen-content details-content">
        <div class="detail-status">
          <div class="detail-status-icon">${icon("close", 23)}</div>
          <strong>支付失败</strong>
          <span>银行卡余额不足</span>
        </div>

        <section class="detail-panel">
          <div class="detail-main-amount">¥268.00</div>
          <div class="detail-row"><span>收款商户</span><strong>拾物商城</strong></div>
          <div class="detail-row"><span>订单编号</span><strong>${ORDER_NUMBER}</strong></div>
          <div class="detail-row"><span>付款方式</span><strong>${card.fullName}</strong></div>
          <div class="detail-row"><span>银行卡号</span><strong>**** **** **** ${card.tail}</strong></div>
          <div class="detail-row"><span>支付渠道</span><strong>银行卡快捷支付</strong></div>
          <div class="detail-row"><span>失败原因</span><strong class="failure-reason">银行卡余额不足</strong></div>
          <div class="detail-row"><span>交易状态</span><strong class="failure-reason">未支付</strong></div>
        </section>

        <div class="details-explain">
          ${icon("info", 17)}
          <p>如需核实账户可用余额，请通过发卡银行的官方渠道查询。当前订单未扣款。</p>
        </div>

        ${isQinghe
          ? `<button class="btn btn-blue full-width details-bank-button" data-action="open-bank">打开青禾银行 ${icon("arrow", 17)}</button>`
          : `<button class="btn btn-outline full-width details-bank-button" data-action="back">返回收银台</button>`}
      </div>
    </section>
  `;
}

function screenBankLaunch() {
  return `
    <section class="screen bank-launch-screen">
      <div class="launch-brand">
        <div class="launch-bank-mark">${icon("bank", 34)}</div>
        <strong>青禾银行</strong>
        <span>手机银行</span>
        <div class="launch-spinner"></div>
        <small>正在打开银行账户…</small>
      </div>
    </section>
  `;
}

function screenBankHome() {
  return `
    <section class="screen bank-screen bank-home-screen">
      ${topBar("青禾银行", "手机银行", { tone: "bank-topbar", brand: "bank-brand", brandText: "青" })}
      <div class="screen-content bank-home-content">

        <section class="balance-card">
          <div class="balance-card-top">
            <div><span class="balance-label">账户可用余额（人民币）</span><strong class="balance-number">¥${money(endingBalance)}</strong></div>
            <div class="balance-bank-mark">${icon("bank", 25)}</div>
          </div>
          <div class="balance-card-bottom">
            <div><span>青禾银行储蓄卡</span><strong>**** **** **** 6208</strong></div>
            <span class="card-chip">借记卡</span>
          </div>
        </section>

        <section class="bank-actions-card">
          <button class="bank-action" data-action="open-transactions">
            <span class="bank-action-icon blue-action">${icon("list", 21)}</span>
            <strong>收支明细</strong>
          </button>
          <button class="bank-action" data-action="toast-transfer">
            <span class="bank-action-icon green-action">${icon("arrow", 21)}</span>
            <strong>转账汇款</strong>
          </button>
          <button class="bank-action" data-action="toast-transfer">
            <span class="bank-action-icon orange-action">${icon("wallet", 21)}</span>
            <strong>账户服务</strong>
          </button>
          <button class="bank-action" data-action="toast-transfer">
            <span class="bank-action-icon purple-action">${icon("receipt", 21)}</span>
            <strong>更多</strong>
          </button>
        </section>

        <section class="bank-list-card">
          <div class="bank-list-heading">
            <div><strong>最近交易</strong><span>近期收支</span></div>
            <button data-action="open-transactions">查看全部 ${icon("chevron", 15)}</button>
          </div>
          ${recentTransactions.map((item) => `
            <div class="mini-transaction">
              <span class="mini-tx-symbol">${item.symbol}</span>
              <span class="mini-tx-copy"><strong>${item.name}</strong><small>${item.detail}</small></span>
              <strong class="mini-tx-amount">−¥${money(item.amount)}</strong>
            </div>
          `).join("")}
        </section>
      </div>

      <nav class="bank-tabbar">
        <button class="active" data-action="bank-home"><span>${icon("home", 19)}</span>首页</button>
        <button data-action="open-transactions"><span>${icon("list", 19)}</span>明细</button>
        <button data-action="toast-transfer"><span>${icon("wallet", 19)}</span>服务</button>
        <button data-action="toast-transfer"><span>${icon("user", 19)}</span>我的</button>
      </nav>
    </section>
  `;
}

function transactionRow(item) {
  return `
    <div class="transaction-row">
      <div class="transaction-name">${item.name}</div>
      <div class="transaction-amount">−¥${money(item.amount)}</div>
      <div class="transaction-copy">${item.detail}</div>
    </div>
  `;
}

function screenTransactions() {
  return `
    <section class="screen bank-screen transactions-screen">
      ${topBar("收支明细", "青禾银行储蓄卡 · 尾号 6208", { tone: "bank-topbar" })}
      <div class="screen-content transactions-content">
        <section class="transactions-summary">
          <div class="summary-expense">
            <span>近一个月支出合计</span>
            <strong>¥${money(totalExpenses)}</strong>
            <small>${categoryCount} 个消费类别 · 分类汇总</small>
          </div>
          <div class="summary-balance">
            <span>账户余额</span>
            <strong>¥${money(endingBalance)}</strong>
          </div>
        </section>

        <section class="transaction-group category-ledger">
          <div class="transaction-group-heading">
            <strong>消费类别</strong>
            <strong>金额</strong>
            <strong>消费说明</strong>
          </div>
          ${transactions.map(transactionRow).join("")}
          <div class="category-total">
            <strong>合计</strong>
            <strong>−¥${money(totalExpenses)}</strong>
            <span>近一个月</span>
          </div>
        </section>
      </div>

      <nav class="bank-tabbar">
        <button data-action="bank-home"><span>${icon("home", 19)}</span>首页</button>
        <button class="active" data-action="open-transactions"><span>${icon("list", 19)}</span>明细</button>
        <button data-action="toast-transfer"><span>${icon("wallet", 19)}</span>服务</button>
        <button data-action="toast-transfer"><span>${icon("user", 19)}</span>我的</button>
      </nav>
    </section>
  `;
}

const renderers = {
  checkout: screenCheckout,
  cashier: screenCashier,
  failure: screenFailure,
  methods: screenMethods,
  "payment-details": screenPaymentDetails,
  "bank-launch": screenBankLaunch,
  "bank-home": screenBankHome,
  transactions: screenTransactions
};

function render() {
  const renderer = renderers[state.screen] || screenCheckout;
  app.innerHTML = renderer();
  document.body.dataset.screen = state.screen;
}

function navigate(screen) {
  state.screen = screen;
  routeStack.push(screen);
  window.history.pushState({ screen }, "", `#${screen}`);
  render();
}

function goBack() {
  if (routeStack.length > 1) {
    window.history.back();
  } else {
    showToast("当前已是订单确认页");
  }
}

function resetDemo() {
  state.screen = "checkout";
  state.selectedCard = "3417";
  state.attemptCount = 0;
  state.isProcessing = false;
  routeStack.splice(0, routeStack.length, "checkout");
  window.history.replaceState({ screen: "checkout" }, "", "#checkout");
  render();
  showToast("已回到付款起始界面");
}

let toastTimer;
function showToast(message) {
  toastNode.textContent = message;
  toastNode.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastNode.classList.remove("show"), 1900);
}

function startPayment() {
  if (state.isProcessing) return;
  state.isProcessing = true;
  render();

  window.setTimeout(() => {
    if (state.screen !== "cashier") return;
    state.isProcessing = false;
    state.attemptCount += 1;
    navigate("failure");
  }, 650);
}

function openBankApp() {
  navigate("bank-launch");
  window.setTimeout(() => {
    if (state.screen === "bank-launch") {
      navigate("bank-home");
    }
  }, 720);
}

app.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;

  const action = control.dataset.action;
  switch (action) {
    case "back":
      goBack();
      break;
    case "reset":
      resetDemo();
      break;
    case "to-cashier":
      navigate("cashier");
      break;
    case "confirm-payment":
      startPayment();
      break;
    case "change-method":
      navigate("methods");
      break;
    case "select-card":
      state.selectedCard = control.dataset.card;
      render();
      break;
    case "confirm-card":
      navigate("cashier");
      break;
    case "view-details":
      navigate("payment-details");
      break;
    case "open-bank":
      openBankApp();
      break;
    case "open-transactions":
      navigate("transactions");
      break;
    case "bank-home":
      state.screen = "bank-home";
      render();
      break;
    case "toast-transfer":
      showToast("此功能不属于本段剧情");
      break;
    default:
      break;
  }
});

window.addEventListener("popstate", () => {
  if (routeStack.length > 1) routeStack.pop();
  state.screen = routeStack[routeStack.length - 1] || "checkout";
  state.isProcessing = false;
  render();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" || event.key === "Backspace") {
    if (event.target.tagName !== "INPUT" && event.target.tagName !== "TEXTAREA") {
      event.preventDefault();
      goBack();
    }
  }
});

window.history.replaceState({ screen: "checkout" }, "", "#checkout");
render();
