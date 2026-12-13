
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

let currentUser = null;
let isAdmin = false;

const $ = id => document.getElementById(id);

function message(text) {
  $("globalMessage").textContent = text;
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.hidden = true);
  const page = $(name + "Page");
  if (page) page.hidden = false;
}

function addText(parent, tag, value) {
  const el = document.createElement(tag);
  el.textContent = value ?? "";
  parent.appendChild(el);
  return el;
}

async function register() {
  const email = $("email").value.trim();
  const password = $("password").value;

  if (!email || password.length < 8) {
    message("Enter a valid email and password of at least 8 characters.");
    return;
  }

  const { error } = await db.auth.signUp({
    email,
    password
  });

  if (error) return message(error.message);

  message("Registration started. Check your email to verify your account.");
}

async function login() {
  const email = $("email").value.trim();
  const password = $("password").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) return message(error.message);

  await loadApp();
}

async function logout() {
  await db.auth.signOut();
  location.reload();
}

async function loadApp() {
  const { data: sessionData } = await db.auth.getSession();
  currentUser = sessionData.session?.user || null;

  if (!currentUser) return;

  $("auth").hidden = true;
  $("app").hidden = false;
  $("logout").hidden = false;
  $("welcome").textContent = "Welcome, " + currentUser.email;

  await checkAdmin();
  await loadBalance();
  await loadHistory();

  if (isAdmin) {
    $("adminPage").hidden = false;
    await loadAdminRequests();
  }
}

async function checkAdmin() {
  const { data, error } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", currentUser.id)
    .maybeSingle();

  isAdmin = !error && data?.role === "admin";
dminPage").hidden = !isAdmin;
}

async function loadBalance() {
  const { data, error } = await db
    .from("profiles")
    .select("balance")
    .eq("id", currentUser.id)
    .single();

  if (error) return message(error.message);

  $("balance").textContent =
 
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

let currentUser = null;
let isAdmin = false;

const $ = id => document.getElementById(id);

function message(text) {
  $("globalMessage").textContent = text;
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.hidden = true);
  const page = $(name + "Page");
  if (page) page.hidden = false;
}

function addText(parent, tag, value) {
  const el = document.createElement(tag);
  el.textContent = value ?? "";
  parent.appendChild(el);
  return el;
}

async function register() {
  const email = $("email").value.trim();
  const password = $("password").value;

  if (!email || password.length < 8) {
    message("Enter a valid email and password of at least 8 characters.");
    return;
  }

  const { error } = await db.auth.signUp({
    email,
    password
  });

  if (error) return message(error.message);

  message("Registration started. Check your email to verify your account.");
}

async function login() {
  const email = $("email").value.trim();
  const password = $("password").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) return message(error.message);

  await loadApp();
}

async function logout() {
  await db.auth.signOut();
  location.reload();
}

async function loadApp() {
  const { data: sessionData } = await db.auth.getSession();
  currentUser = sessionData.session?.user || null;

  if (!currentUser) return;

  $("auth").hidden = true;
  $("app").hidden = false;
  $("logout").hidden = false;
  $("welcome").textContent = "Welcome, " + currentUser.email;

  await checkAdmin();
  await loadBalance();
  await loadHistory();

  if (isAdmin) {
    $("adminPage").hidden = false;
    await loadAdminRequests();
  }
}

async function checkAdmin() {
  const { data, error } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", currentUser.id)
    .maybeSingle();

  isAdmin = !error && data?.role === "admin";
  $("adminPage").hidden = !isAdmin;
}

async function loadBalance() {
  const { data, error } = await db
    .from("profiles")
    .select("balance")
    .eq("id", currentUser.id)
    .single();

  if (error) return message(error.message);

  $("balance").textContent =
    Number(data.balance).toFixed(2) + " USDT";
}

async function submitBuy() {
  const amount = Number($("buyAmount").value);
  const reference = $("buyReference").value.trim();

  if (!Number.isFinite(amount) || amount < 50)
    return message("Minimum demo buy request is 50 USDT.");

  if (!reference)
    return message("Enter a demo transaction reference.");

  const { error } = await db.from("transactions").insert({
    user_id: currentUser.id,
    type: "buy",
    amount,
    reference,
    status: "pending"
  });

  if (error) return message(error.message);

  $("buyAmount").value = "";
  $("buyReference").value = "";
  message("Demo buy request submitted.");
  await loadHistory();
}

async function submitSell() {
  const reference = $("sellReference").value.trim();
  const provider = $("provider").value;

  if (!reference)
    return message("Enter a demo payout reference.");

  const { error } = await db.from("transactions").insert({
    user_id: currentUser.id,
    type: "sell",
    amount: 0,
    reference: provider + " / " + reference,
    status: "pending"
  });

  if (error) return message(error.message);

  $("sellReference").value = "";
  message("Demo sell request submitted.");
  await loadHistory();
}

async function loadHistory() {
  const { data, error } = await db
    .from("transactions")
    .select("id,type,amount,status,created_at,reference")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) return message(error.message);

  const root = $("history");
  root.replaceChildren();

  if (!data.length) {
    addText(root, "p", "No transactions yet.");
    return;
  }

  data.forEach(tx => {
    const item = document.createElement("div");
    item.className = "item";
    addText(item, "strong", tx.type.toUpperCase());
    addText(item, "div", Number(tx.amount).toFixed(2) + " USDT");
    addText(item, "small", "Status: " + tx.status);
    addText(item, "small", "Reference: " + (tx.reference || "-"));
    root.appendChild(item);
  });

  await loadBalance();
}

async function loadAdminRequests() {
  if (!isAdmin) return;

  const { data, error } = await db
    .from("transactions")
    .select("id,user_id,type,amount,status,reference,created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) return message(error.message);

  const root = $("adminRequests");
  root.replaceChildren();

  if (!data.length) {
    addText(root, "p", "No pending requests.");
    return;
  }

  data.forEach(tx => {
    const item = document.createElement("div");
    item.className = "admin-item";

    addText(item, "strong", tx.type.toUpperCase());
    addText(item, "p", "User ID: " + tx.user_id);
    addText(item, "p", "Amount: " + tx.amount + " USDT");
    addText(item, "p", "Reference: " + (tx.reference || "-"));

    if (tx.type === "sell") {
      const amount = document.createElement("input");
      amount.type = "number";
      amount.min = "0.01";
      amount.step = "0.01";
      amount.placeholder = "Admin sell amount";
      item.appendChild(amount);

      addAdminButton(item, tx.id, "success", amount);
    } else {
      addAdminButton(item, tx.id, "success", null);
    }

    addAdminButton(item, tx.id, "failed", null);
    root.appendChild(item);
  });
}

function addAdminButton(parent, id, decision, amountInput) {
  const btn = document.createElement("button");
  btn.textContent = decision === "success" ? "Approve" : "Fail";

  if (decision === "failed") btn.className = "secondary";

  btn.onclick = async () => {
    if (!isAdmin) return message("Admin access required.");

    const sellAmount = amountInput
      ? Number(amountInput.value)
      : null;

    if (amountInput &&
        (!Number.isFinite(sellAmount) || sellAmount <= 0)) {
      return message("Enter a valid sell amount.");
    }

    btn.disabled = true;

    const { error } = await db.rpc("admin_review_transaction", {
      p_transaction_id: id,
      p_decision: decision,
      p_sell_amount: sellAmount
    });

    btn.disabled = false;

    if (error) return message(error.message);

    message("Request updated.");
    await loadAdminRequests();
    await loadHistory();
  };

  parent.appendChild(btn);
}

$("login").addEventListener("click", login);
$("register").addEventListener("click", register);
$("logout").addEventListener("click", logout);
$("submitBuy").addEventListener("click", submitBuy);
$("submitSell").addEventListener("click", submitSell);
$("refreshAdmin").addEventListener("click", loadAdminRequests);

document.querySelectorAll("[data-page]").forEach(btn => {
  btn.addEventListener("click", () => showPage(btn.dataset.page));
});

db.auth.onAuthStateChange(() => {
  setTimeout(loadApp, 0);
});

loadApp();
￼Enter   Number(data.balance).toFixed(2) + " USDT";
}

async function submitBuy() {
  const amount = Number($("buyAmount").value);
  const reference = $("buyReference").value.trim();

  if (!Number.isFinite(amount) || amount < 50)
    return message("Minimum demo buy request is 50 USDT.");

  if (!reference)
    return message("Enter a demo transaction reference.");

  const { error } = await db.from("transactions").insert({
    user_id: currentUser.id,
    type: "buy",
    amount,
    reference,
    status: "pending"
  });

  if (error) return message(error.message);

  $("buyAmount").value = "";
  $("buyReference").value = "";
  message("Demo buy request submitted.");
  await loadHistory();
}

async function submitSell() {
  const reference = $("sellReference").value.trim();
  const provider = $("provider").value;

  if (!reference)
    return message("Enter a demo payout reference.");

  const { error } = await db.from("transactions").insert({
    user_id: currentUser.id,
    type: "sell",
    amount: 0,
    reference: provider + " / " + reference,
    status: "pending"
  });

  if (error) return message(error.message);

  $("sellReference").value = "";
  message("Demo sell request submitted.");
  await loadHistory();
}

async function loadHistory() {
  const { data, error } = await db
    .from("transactions")
    .select("id,type,amount,status,created_at,reference")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) return message(error.message);

  const root = $("history");
  root.replaceChildren();

  if (!data.length) {
    addText(root, "p", "No transactions yet.");
    return;
  }

  data.forEach(tx => {
    const item = document.createElement("div");
    item.className = "item";
    addText(item, "strong", tx.type.toUpperCase());
    addText(item, "div", Number(tx.amount).toFixed(2) + " USDT");
    addText(item, "small", "Status: " + tx.status);
    addText(item, "small", "Reference: " + (tx.reference || "-"));
    root.appendChild(item);
  });

  await loadBalance();
}

async function loadAdminRequests() {
  if (!isAdmin) return;

