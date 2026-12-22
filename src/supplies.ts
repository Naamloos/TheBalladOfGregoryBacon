import { pantry } from './menu';
import { speakerBox } from './dialogue';

export function purchase(
  stock: Map<string, number>,
  balance: number,
  commit: (cart: Map<string, number>, cost: number) => void,
  speak: (line: string) => void,
) {
  const dialog = document.createElement('dialog');
  dialog.className = 'supplier';
  dialog.innerHTML = `<form method="dialog"><header><b>BACON WHOLESALE</b><button aria-label="Close">×</button></header>
  <p>Fridge delivery · Up to 6 each · Credit accepted</p>
  <section></section>
  <footer><button type="button" class="fill">Fill to 3</button><button type="button" class="recall">Recall loose items</button>
  <strong></strong><button class="buy" type="button">Buy</button></footer></form>`;
  const cart = new Map<string, number>();
  let cost = 0;
  function update() {
    cost = 0;
    for (const [id, n] of cart) cost += pantry[id][1] * n;
    dialog.querySelector('strong')!.textContent = 'Total $' + cost + ' · Balance $' + (balance - cost);
    dialog.querySelector<HTMLButtonElement>('.buy')!.disabled = cost === 0;
    for (const row of dialog.querySelectorAll<HTMLElement>('[data-item]')) {
      const id = row.dataset.item!;
      const n = cart.get(id) ?? 0;
      row.querySelector('b')!.textContent = String(n);
      row.querySelector<HTMLButtonElement>('.less')!.disabled = !n;
      row.querySelector<HTMLButtonElement>('.more')!.disabled = n + stock.get(id)! >= 6;
    }
  }
  for (const [id, [label, price]] of Object.entries(pantry)) {
    const row = document.createElement('div');
    row.dataset.item = id;
    row.innerHTML = `<span>${label} <small>×${stock.get(id)}</small></span><em>$${price}</em><button type="button" class="less" aria-label="Remove ${label}">−</button><b>0</b><button type="button" class="more" aria-label="Add ${label}">+</button>`;
    for (const button of row.querySelectorAll('button'))
      button.onclick = () => {
        const count = (cart.get(id) ?? 0) + (button.className === 'more' ? 1 : -1);
        cart.set(id, count);
        update();
        speak(label + ', ' + count + '. Total ' + cost + ' dollars.');
      };
    dialog.querySelector('section')!.append(row);
  }
  dialog.querySelector<HTMLButtonElement>('.fill')!.onclick = () => {
    for (const [id, n] of stock) cart.set(id, Math.max(3 - n, 0));
    update();
    speak('Refill to three. Total ' + cost + ' dollars.');
  };
  dialog.querySelector<HTMLButtonElement>('.buy')!.onclick = () => {
    dialog.close();
    commit(cart, cost);
  };
  dialog.querySelector<HTMLButtonElement>('.recall')!.onclick = () => {
    dialog.close();
    commit(new Map(), 0);
  };
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  const box = speakerBox();
  box.show('Bacon Wholesale', 'Buy supplies on credit or recall loose ingredients free.');
  dialog.querySelector('header')!.after(box.root);
  update();
  document.body.append(dialog);
  dialog.showModal();
  speak('Bacon Wholesale. Buy supplies on credit or recall loose ingredients free.');
}
