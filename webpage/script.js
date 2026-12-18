// JavaScript: สิ่งที่เกิดขึ้นตอนกด
const homework = [];

const form = document.getElementById("add-form");
const input = document.getElementById("homework-input");
const list = document.getElementById("homework-list");

function render() {
  list.innerHTML = "";

  homework.forEach((item) => {
    const li = document.createElement("li");

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = item.title;

    const edit = document.createElement("button");
    edit.className = "edit";
    edit.textContent = "แก้";
    edit.addEventListener("click", async () => {
      const newTitle = prompt("ชื่อการบ้านใหม่", item.title);
      if (newTitle !== null && newTitle.trim() !== "") {
        await fetch("/api/items/" + item.id, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: newTitle.trim() })
        });
        load();
      }
    });

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.textContent = "ลบ";
    remove.addEventListener("click", async () => {
      await fetch("/api/items/" + item.id, { method: "DELETE" });
      load();
    });

    li.append(title, edit, remove);
    list.appendChild(li);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (title === "") return;
  await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title })
  });
  input.value = "";
  load();
});

async function load() {
  const response = await fetch("/api/items");
  const data = await response.json();
  homework.length = 0;
  homework.push(...data);
  render();
}

load();
