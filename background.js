import OBR from "@owlbear-rodeo/sdk";
import { watchQueue, PRIORITIES } from "./shared.js";

let seen = null; // заявки, о которых уже сообщали: "id:ts"
let wasFirst = false;

function handleState(state) {
  const count = state.queue.length;

  // Значок с числом заявок на кнопке расширения
  OBR.action.setBadgeText(count > 0 ? String(count) : undefined);

  const keys = new Set(state.queue.map((e) => `${e.id}:${e.ts}:${e.priority}`));

  if (seen === null) {
    // Первое срабатывание после загрузки: запоминаем, ничего не показываем
    seen = keys;
    wasFirst = state.queue[0]?.id === state.me.id;
    return;
  }

  for (const [i, entry] of state.queue.entries()) {
    const key = `${entry.id}:${entry.ts}:${entry.priority}`;
    if (seen.has(key)) continue;
    if (entry.id === state.me.id) {
      OBR.notification.show(`Вы в очереди: №${i + 1}`, "SUCCESS");
    } else if (state.me.role === "GM") {
      OBR.notification.show(`${PRIORITIES[entry.priority]} — ${entry.name} просит слова (№${i + 1})`, "INFO");
    }
  }
  seen = keys;

  const isFirst = state.queue[0]?.id === state.me.id;
  if (isFirst && !wasFirst && state.queue.length > 0) {
    OBR.notification.show("Ваша очередь говорить!", "SUCCESS");
  }
  wasFirst = isFirst;
}

OBR.onReady(async () => {
  OBR.action.setBadgeBackgroundColor("#d94f4f");

  await watchQueue(OBR, handleState);
});
