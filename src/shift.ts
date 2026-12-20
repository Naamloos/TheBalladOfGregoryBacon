import type { Lane } from './customers';
import { ingredients } from './menu';

type Channel = Lane | 'delivery';

const startHour = 8;
const lunchRotation = ['cheese', 'bun', 'pickle-jar', 'sponge', 'soda-cup', 'eyeball'];
export const lunchBonus = 5;
export const dinnerGoal = 3;
export const dinnerBonus = 10;
export const closingTarget = 5;
export const trickBonus = 5;
const dollars = (value: number) => (value < 0 ? '−$' : '$') + Math.abs(value);

export class Shift {
  day = 1;
  minutes = startHour * 60;
  openingCash = 0;
  sales = { counter: 0, drive: 0, delivery: 0 };
  counts = { counter: 0, drive: 0, delivery: 0 };
  night = false;
  expenses = 0;
  rejected = 0;
  markup = 0;
  combo = 0;
  earlyClose = false;
  tricks = 0;
  perfect = 0;
  recordCombo = 0;
  recordServed = 0;
  get award() {
    if (this.tricks) return 'Air Fryer • ' + this.tricks + ' airborne orders';
    if (this.perfect) return 'Suspiciously competent • ' + this.perfect + ' perfect';
    if (this.expired) return 'Social distancing • ' + this.expired + ' walkouts';
    return this.served ? 'Technically employed' : 'On a paid break';
  }
  bestCombo = 0;
  expired = 0;
  bonus = 0;
  // Daily rush recap counters (reset each morning; migrated to 0 for older saves).
  lunchServed = 0;
  lunchPay = 0;
  dinnerStreaks = 0;
  dinnerPay = 0;
  // Daily: junk spending, Gregory's verdicts and tax payments or IRS penalties.
  personal = 0;
  boss = 0;
  taxes = 0;
  // Carried across days: 10% of every sale is owed until filed.
  taxOwed = 0;
  unpaidDays = 0;
  get lunchItem() {
    return lunchRotation[(this.day - 1) % lunchRotation.length];
  }
  get lunchName() {
    return ingredients[this.lunchItem];
  }
  get lunch() {
    return !this.night && this.minutes >= 720 && this.minutes < 840 ? this.lunchItem : '';
  }
  get dinner() {
    return !this.night && this.minutes >= 1080 && !this.late;
  }
  get rush() {
    return !!this.lunch || this.dinner;
  }

  get served() {
    return this.counts.counter + this.counts.drive + this.counts.delivery;
  }
  get net() {
    const sales = this.sales.counter + this.sales.drive + this.sales.delivery;
    return sales - this.expenses - this.personal - this.taxes + this.boss;
  }
  get balance() {
    return this.openingCash + this.net;
  }
  get time() {
    const n = Math.floor(this.minutes);
    return String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  get late() {
    return this.minutes >= 20 * 60;
  }
  tick(dt: number) {
    const previous = Math.floor(this.minutes);
    this.minutes += dt;
    if (previous < 1080 && this.dinner) this.combo = 0;
    if (previous < 1200 && this.late) this.combo = Math.min(5, this.combo);
    return previous !== Math.floor(this.minutes);
  }
  pay(lane: Channel, amount: number) {
    this.sales[lane] += amount;
    this.counts[lane]++;
    this.recordCombo = Math.max(this.recordCombo, this.bestCombo);
    this.recordServed = Math.max(this.recordServed, this.served);
    this.taxOwed += amount * 0.1;
  }
  // Pays the tax bill plus any penalty. Returns the amount charged.
  fileTaxes(penalty = 1) {
    const due = Math.ceil(this.taxOwed * penalty);
    this.taxes += due;
    this.taxOwed = 0;
    this.unpaidDays = 0;
    return due;
  }
  nextDay() {
    this.openingCash = this.balance;
    this.day++;
    this.minutes = startHour * 60;
    this.sales = { counter: 0, drive: 0, delivery: 0 };
    this.counts = { counter: 0, drive: 0, delivery: 0 };
    this.night = false;
    this.expenses = 0;
    this.personal = this.boss = this.taxes = 0;
    if (this.taxOwed >= 1) this.unpaidDays++;
    this.combo = this.bestCombo = this.expired = this.bonus = 0;
    this.lunchServed = this.lunchPay = this.dinnerStreaks = this.dinnerPay = 0;
    this.rejected = this.tricks = this.perfect = 0;
    this.earlyClose = false;
  }
  private shownBalance?: number;
  render() {
    const money = document.querySelector('#money')!;
    money.innerHTML =
      this.time +
      (this.night ? ' NIGHT' : this.earlyClose ? ' CLOSING' : this.rush ? ' RUSH' : this.late ? ' CLOSING' : '') +
      ' · ' +
      dollars(this.balance) +
      (!this.dinner && this.combo > 1 ? ' ×' + this.combo : '') +
      (this.dinner
        ? '<small>Dinner ' +
          (this.combo % dinnerGoal) +
          '/' +
          dinnerGoal +
          ' · +$' +
          dinnerBonus +
          '</small>'
        : '') +
      (this.lunch ? '<small>★ ' + ingredients[this.lunch] + ' +$' + lunchBonus + '</small>' : '');
    // Flash the counter green or red when the balance moves, restarting the animation each time.
    if (this.shownBalance !== undefined && this.shownBalance !== this.balance) {
      money.classList.remove('gain', 'loss');
      void (money as HTMLElement).offsetWidth;
      money.classList.add(this.balance > this.shownBalance ? 'gain' : 'loss');
    }
    this.shownBalance = this.balance;
  }
  manage(closeEarly?: () => void) {
    const dialog = document.createElement('dialog');
    dialog.className = 'ledger';
    const row = (name: string, value: number) =>
      '<div><span>' + name + '</span><b>' + dollars(value) + '</b></div>';
    const statement =
      row('Opening balance', this.openingCash) +
      row('Dine-in × ' + this.counts.counter, this.sales.counter) +
      row('Drive-thru × ' + this.counts.drive, this.sales.drive) +
      row('Delivery × ' + this.counts.delivery, this.sales.delivery) +
      row('Supplies', -this.expenses) +
      (this.personal ? row('Personal purchases', -this.personal) : '') +
      (this.boss ? row('Verdicts & awards', this.boss) : '') +
      (this.taxes ? row('Taxes and penalties', -this.taxes) : '') +
      row('Net income', this.net) +
      row('Cash on hand', this.balance);
    const lunchStatus =
      this.lunchServed > 0
        ? `× ${this.lunchServed} · ${dollars(this.lunchPay)}`
        : this.minutes < 720
          ? '12:00–14:00'
          : 'None served';
    const dinnerProgress = this.dinner ? ` (${this.combo % dinnerGoal}/${dinnerGoal})` : '';
    const dinnerStatus =
      this.dinnerStreaks > 0
        ? `× ${this.dinnerStreaks} · ${dollars(this.dinnerPay)}${dinnerProgress}`
        : this.dinner
          ? `0 streaks${dinnerProgress}`
          : this.minutes < 1080
            ? '18:00–20:00'
            : 'None completed';
    const recap =
      `<div><span>Lunch (${this.lunchName})</span><b>${lunchStatus}</b></div>` +
      `<div><span>Dinner streaks (×${dinnerGoal})</span><b>${dinnerStatus}</b></div>` +
      `<div><span>Best combo · Tips & bonuses</span><b>${this.bestCombo > 1 ? '×' + this.bestCombo : '—'} · ${dollars(this.bonus)}</b></div>`;
    const phase = this.night
      ? 'Night. Deliver, explore, then sleep in your sleeping bag.'
      : this.late || this.earlyClose
        ? 'Closed to new customers. Finish the open tickets.'
        : 'Doors close at 20:00. Night deliveries follow.';
    dialog.innerHTML = `<form method="dialog"><header>DAY ${this.day} · ${this.time}<button aria-label="Close">×</button></header>
      <div><h2>Shift report</h2><section>${statement}</section>
      <h3>${this.award}</h3>
      <p>Personal bests · ${this.recordServed} orders in a day · ×${this.recordCombo} combo</p>
      <h3>Rush recap</h3><section class="recap">${recap}</section></div><div>
      <p>${this.rejected} rejected · ${this.expired} left · ${phase}</p>
      ${closeEarly ? '<button class="close-early" type="button">Close early · ' + (this.served >= closingTarget ? 'Finish open tickets' : this.served + '/' + closingTarget + ' served') + '</button>' : ''}
      <label>Menu adjustment <b></b><input type="range" min="-25" max="75" step="5" value="${this.markup}"></label>
      <p class="quote"></p>
      <p>New orders only. Higher prices slow the next arrival. Supplies can be bought on credit.</p>
      <p class="tax">Taxes owed ${dollars(Math.ceil(this.taxOwed))}${this.unpaidDays ? ' · unpaid for ' + this.unpaidDays + ' day(s)' : ''}</p>
      <footer><button type="button" class="file">File taxes</button><button>Back to work</button></footer></div></form>`;
    const early = dialog.querySelector<HTMLButtonElement>('.close-early');
    if (early && closeEarly) {
      early.disabled = this.served < closingTarget;
      early.onclick = () => {
        dialog.close();
        closeEarly();
      };
    }
    const file = dialog.querySelector<HTMLButtonElement>('.file')!;
    file.disabled = this.taxOwed < 1;
    file.onclick = () => {
      const paid = this.fileTaxes();
      dialog.querySelector('.tax')!.textContent =
        'Filed. ' + dollars(paid) + ' paid. The IRS forgets you, for now.';
      file.disabled = true;
      this.render();
    };
    const input = dialog.querySelector('input')!;
    input.oninput = () => {
      this.markup = Number(input.value);
      dialog.querySelector('label b')!.textContent =
        (this.markup > 0 ? '+' : '') + this.markup + '%';
      dialog.querySelector('.quote')!.textContent =
        'A $10 order becomes ' + dollars(Math.round(10 * (1 + this.markup / 100))) + '.';
    };
    input.dispatchEvent(new Event('input'));
    document.body.append(dialog);
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  }
}
