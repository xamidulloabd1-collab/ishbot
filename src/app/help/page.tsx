export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Yordam</h1>
      <div className="mt-6 space-y-4">
        <section className="card p-6">
          <h2 className="font-display font-semibold">IshBot nima?</h2>
          <p className="text-sm text-ink/70 mt-2">
            IshBot — O‘zbekiston uchun yaratilgan ikki tomonlama karyera marketplace demo platformasi.
            Ish izlovchilar va ish beruvchilar uchun mo‘ljallangan. Barcha ma’lumotlar brauzeringizda (IndexedDB) saqlanadi.
          </p>
        </section>
        <section className="card p-6">
          <h2 className="font-display font-semibold">Bot simulyatori buyruqlari</h2>
          <ul className="text-sm text-ink/70 mt-2 space-y-1 font-mono">
            <li>/jobs — vakansiyalar ro‘yxati</li>
            <li>/search — qidirish</li>
            <li>/applications — arizalar tarixi</li>
            <li>/help — yordam</li>
            <li>/reset — sessiyani tozalash</li>
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-display font-semibold">Maxfiylik</h2>
          <p className="text-sm text-ink/70 mt-2">
            Barcha ma’lumotlar lokal saqlanadi. Hech qanday serverga yuborilmaydi. 
            Parol yoki maxfiy kalitlar LocalStorage da saqlanmaydi.
            Bu demo platforma — real ish beruvchilarga ariza yubormaydi.
          </p>
        </section>
      </div>
    </div>
  );
}
