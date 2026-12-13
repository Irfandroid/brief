import { ArrowLeft, Check, CheckCircle } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTitle } from "../lib/useTitle";

type BriefData = {
  type: string;
  description: string;
  budget: string;
  timeline: string;
  addons: string[];
  name: string;
  email: string;
  company: string;
};

type Errors = Partial<Record<keyof BriefData, string>>;

const STORAGE_KEY = "brief-draft-v1";

const projectTypes = [
  { value: "website", label: "Website", hint: "Marketing, portfolio, editorial." },
  { value: "app", label: "Web app", hint: "Dashboard, tool, produk internal." },
  { value: "system", label: "Design system", hint: "Komponen, token, dokumentasi." },
];

const budgets = [
  { value: "under-10", label: "Di bawah Rp 10 juta" },
  { value: "10-25", label: "Rp 10-25 juta" },
  { value: "25-50", label: "Rp 25-50 juta" },
  { value: "50-plus", label: "Rp 50 juta ke atas" },
];

const timelines = [
  { value: "2-4-weeks", label: "2-4 minggu" },
  { value: "1-2-months", label: "1-2 bulan" },
  { value: "flexible", label: "Fleksibel" },
];

const addonOptions = [
  { value: "a11y", label: "Audit aksesibilitas" },
  { value: "perf", label: "Optimasi performa" },
  { value: "design", label: "Desain antarmuka" },
];

const steps = [
  { id: "project", label: "Proyek" },
  { id: "scope", label: "Ruang lingkup" },
  { id: "contact", label: "Kontak" },
  { id: "review", label: "Tinjau" },
] as const;

const emptyData: BriefData = {
  type: "",
  description: "",
  budget: "",
  timeline: "",
  addons: [],
  name: "",
  email: "",
  company: "",
};

function loadDraft(): { data: BriefData; step: number } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: Partial<BriefData>; step?: number };
    if (!parsed || typeof parsed !== "object") return null;
    return {
      data: { ...emptyData, ...parsed.data, addons: Array.isArray(parsed.data?.addons) ? parsed.data!.addons : [] },
      step: Math.min(3, Math.max(0, Number(parsed.step) || 0)),
    };
  } catch {
    return null;
  }
}

function validate(step: number, data: BriefData): Errors {
  const errors: Errors = {};
  if (step === 0) {
    if (!data.type) errors.type = "Pilih jenis proyek.";
    if (data.description.trim().length < 20) {
      errors.description = "Tulis minimal 20 karakter.";
    }
  }
  if (step === 1) {
    if (!data.budget) errors.budget = "Pilih rentang anggaran.";
    if (!data.timeline) errors.timeline = "Pilih waktu pengerjaan.";
  }
  if (step === 2) {
    if (!data.name.trim()) errors.name = "Nama wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = "Masukkan email yang valid.";
    }
  }
  return errors;
}

function optionLabel(options: { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function Brief() {
  useTitle("Brief - Muhamad Irfan Afriyansyah");
  const [initial] = useState(loadDraft);
  const [data, setData] = useState<BriefData>(initial?.data ?? emptyData);
  const [step, setStep] = useState(initial?.step ?? 0);
  const [errors, setErrors] = useState<Errors>({});
  const [focusError, setFocusError] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step }));
    } catch {
      // Storage can be blocked; the form still works.
    }
  }, [data, step, submitted]);

  useEffect(() => {
    if (!focusError) return;
    const first = document.querySelector<HTMLElement>(".brief [aria-invalid='true']");
    first?.focus();
    setFocusError(false);
  }, [focusError, errors]);

  const update = <K extends keyof BriefData>(key: K, value: BriefData[K]) => {
    setData((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const toggleAddon = (value: string) => {
    setData((current) => ({
      ...current,
      addons: current.addons.includes(value)
        ? current.addons.filter((item) => item !== value)
        : [...current.addons, value],
    }));
  };

  const next = () => {
    const found = validate(step, data);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFocusError(true);
      return;
    }
    setStep((current) => Math.min(3, current + 1));
  };

  const back = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    for (let index = 0; index < 3; index += 1) {
      const found = validate(index, data);
      if (Object.keys(found).length > 0) {
        setStep(index);
        setErrors(found);
        setFocusError(true);
        return;
      }
    }
    setSubmitted(true);
  };

  const reset = () => {
    setData(emptyData);
    setStep(0);
    setErrors({});
    setSubmitted(false);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <main id="konten" className="brief min-h-[100dvh] bg-[#F7F3EA] text-[#15171A]">
      <header className="border-b border-[#D9D2C4]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase">Brief</span>
          <div className="flex items-center gap-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6457]">
              Demo, tanpa pengiriman
            </span>
            <Link
              to="https://irfandroid.github.io/#work"
              className="inline-flex items-center gap-2 text-sm text-[#15171A] underline decoration-[#D9D2C4] underline-offset-4 hover:decoration-[#15171A]"
            >
              <ArrowLeft size={14} weight="regular" />
              <span className="hidden sm:inline">Portofolio</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] md:grid-cols-12">
        <aside className="bg-[#14213D] px-6 py-10 text-[#F7F3EA] md:col-span-4 md:min-h-[calc(100dvh-4rem)] md:px-10 md:py-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F7F3EA]/55">
            Brief proyek
          </p>
          <h1 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] leading-[1.02] tracking-[-0.035em]">
            Ceritakan proyeknya.
          </h1>
          <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#F7F3EA]/70">
            Empat langkah singkat. Draf tersimpan di browser ini.
          </p>

          <ol className="mt-10 hidden space-y-4 md:block">
            {steps.map((item, index) => {
              const complete = submitted || index < step;
              const active = !submitted && index === step;
              return (
                <li
                  key={item.id}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-3 text-sm ${
                    active ? "text-[#F7F3EA]" : complete ? "text-[#F7F3EA]/65" : "text-[#F7F3EA]/40"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                      active
                        ? "border-[#E4572E] bg-[#E4572E] text-[#F7F3EA]"
                        : complete
                          ? "border-[#F7F3EA]/40"
                          : "border-[#F7F3EA]/20"
                    }`}
                  >
                    {complete ? <Check size={13} weight="bold" /> : index + 1}
                  </span>
                  {item.label}
                </li>
              );
            })}
          </ol>

          <div className="mt-8 md:mt-10">
            <div className="h-1 bg-[#F7F3EA]/15">
              <div
                className="h-full bg-[#E4572E] transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F7F3EA]/50">
              Langkah {step + 1} dari {steps.length}
            </p>
          </div>
        </aside>

        <section className="px-5 py-10 md:col-span-8 md:px-10 md:py-14 lg:px-14">
          <div className="mx-auto max-w-[620px]">
            {submitted ? (
              <div>
                <CheckCircle size={32} weight="regular" className="text-[#E4572E]" />
                <h2 className="mt-5 text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.05] tracking-[-0.03em]">
                  Brief tercatat.
                </h2>
                <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-[#6B6457]">
                  Ini demo, jadi tidak ada data yang dikirim. Draf di browser sudah dihapus.
                </p>
                <dl className="mt-8 divide-y divide-[#D9D2C4] border-y border-[#D9D2C4] text-sm">
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-[#6B6457]">Jenis</dt>
                    <dd>{optionLabel(projectTypes, data.type)}</dd>
                  </div>
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-[#6B6457]">Anggaran</dt>
                    <dd>{optionLabel(budgets, data.budget)}</dd>
                  </div>
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-[#6B6457]">Waktu</dt>
                    <dd>{optionLabel(timelines, data.timeline)}</dd>
                  </div>
                  <div className="flex justify-between gap-6 py-3">
                    <dt className="text-[#6B6457]">Kontak</dt>
                    <dd className="text-right">
                      {data.name}
                      <br />
                      {data.email}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-8 inline-flex h-11 items-center bg-[#14213D] px-5 text-sm text-[#F7F3EA] transition-colors duration-150 ease-out hover:bg-[#0C1528]"
                >
                  Buat brief lain
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                {errorCount > 0 ? (
                  <p role="alert" className="mb-6 border-l-2 border-[#B42318] pl-3 text-sm text-[#B42318]">
                    Ada {errorCount} field yang perlu diperiksa.
                  </p>
                ) : null}

                {step === 0 ? (
                  <div>
                    <h2 className="text-xl tracking-[-0.02em]">Tentang proyek</h2>
                    <fieldset className="mt-6">
                      <legend className="text-sm">Jenis proyek</legend>
                      <div className="mt-3 grid gap-2 sm:grid-cols-3">
                        {projectTypes.map((option) => (
                          <label
                            key={option.value}
                            className={`flex cursor-pointer flex-col gap-1 border p-4 transition-colors duration-150 ease-out ${
                              data.type === option.value
                                ? "border-[#E4572E] bg-[#FDF0EB]"
                                : "border-[#B7AF9E] hover:border-[#15171A]"
                            }`}
                          >
                            <span className="flex items-center gap-2 text-sm">
                              <input
                                id={`type-${option.value}`}
                                type="radio"
                                name="type"
                                value={option.value}
                                checked={data.type === option.value}
                                onChange={() => update("type", option.value)}
                                aria-invalid={Boolean(errors.type)}
                                aria-describedby={errors.type ? "type-error" : undefined}
                                className="accent-[#E4572E]"
                              />
                              {option.label}
                            </span>
                            <span className="text-xs leading-relaxed text-[#6B6457]">{option.hint}</span>
                          </label>
                        ))}
                      </div>
                      {errors.type ? (
                        <p id="type-error" className="mt-2 text-xs text-[#B42318]">
                          {errors.type}
                        </p>
                      ) : null}
                    </fieldset>

                    <div className="mt-6">
                      <label htmlFor="description" className="text-sm">
                        Gambaran singkat
                      </label>
                      <textarea
                        id="description"
                        rows={4}
                        value={data.description}
                        onChange={(event) => update("description", event.target.value)}
                        aria-invalid={Boolean(errors.description)}
                        aria-describedby={errors.description ? "description-error" : "description-help"}
                        className="mt-2 w-full resize-y border border-[#8C8472] bg-white px-3 py-3 text-sm outline-none"
                      />
                      {errors.description ? (
                        <p id="description-error" className="mt-2 text-xs text-[#B42318]">
                          {errors.description}
                        </p>
                      ) : (
                        <p id="description-help" className="mt-2 text-xs text-[#6B6457]">
                          Minimal 20 karakter. Tulis masalah, bukan solusinya.
                        </p>
                      )}
                    </div>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div>
                    <h2 className="text-xl tracking-[-0.02em]">Ruang lingkup</h2>
                    <fieldset className="mt-6">
                      <legend className="text-sm">Anggaran</legend>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {budgets.map((option) => (
                          <label
                            key={option.value}
                            className={`flex cursor-pointer items-center gap-3 border p-4 text-sm transition-colors duration-150 ease-out ${
                              data.budget === option.value
                                ? "border-[#E4572E] bg-[#FDF0EB]"
                                : "border-[#B7AF9E] hover:border-[#15171A]"
                            }`}
                          >
                            <input
                              id={`budget-${option.value}`}
                              type="radio"
                              name="budget"
                              value={option.value}
                              checked={data.budget === option.value}
                              onChange={() => update("budget", option.value)}
                              aria-invalid={Boolean(errors.budget)}
                              aria-describedby={errors.budget ? "budget-error" : undefined}
                              className="accent-[#E4572E]"
                            />
                            {option.label}
                          </label>
                        ))}
                      </div>
                      {errors.budget ? (
                        <p id="budget-error" className="mt-2 text-xs text-[#B42318]">
                          {errors.budget}
                        </p>
                      ) : null}
                    </fieldset>

                    <fieldset className="mt-6">
                      <legend className="text-sm">Waktu pengerjaan</legend>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {timelines.map((option) => (
                          <label
                            key={option.value}
                            className={`flex cursor-pointer items-center gap-2 border px-4 py-3 text-sm transition-colors duration-150 ease-out ${
                              data.timeline === option.value
                                ? "border-[#E4572E] bg-[#FDF0EB]"
                                : "border-[#B7AF9E] hover:border-[#15171A]"
                            }`}
                          >
                            <input
                              id={`timeline-${option.value}`}
                              type="radio"
                              name="timeline"
                              value={option.value}
                              checked={data.timeline === option.value}
                              onChange={() => update("timeline", option.value)}
                              aria-invalid={Boolean(errors.timeline)}
                              aria-describedby={errors.timeline ? "timeline-error" : undefined}
                              className="accent-[#E4572E]"
                            />
                            {option.label}
                          </label>
                        ))}
                      </div>
                      {errors.timeline ? (
                        <p id="timeline-error" className="mt-2 text-xs text-[#B42318]">
                          {errors.timeline}
                        </p>
                      ) : null}
                    </fieldset>

                    <fieldset className="mt-6">
                      <legend className="text-sm">Tambahan</legend>
                      <div className="mt-3 grid gap-2 sm:grid-cols-3">
                        {addonOptions.map((option) => (
                          <label
                            key={option.value}
                            className="flex cursor-pointer items-center gap-2 border border-[#B7AF9E] p-3 text-sm hover:border-[#15171A]"
                          >
                            <input
                              type="checkbox"
                              checked={data.addons.includes(option.value)}
                              onChange={() => toggleAddon(option.value)}
                              className="accent-[#E4572E]"
                            />
                            {option.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div>
                    <h2 className="text-xl tracking-[-0.02em]">Kontak</h2>
                    <div className="mt-6 grid gap-5">
                      <div>
                        <label htmlFor="name" className="text-sm">
                          Nama
                        </label>
                        <input
                          id="name"
                          type="text"
                          value={data.name}
                          onChange={(event) => update("name", event.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "name-error" : undefined}
                          className="mt-2 h-11 w-full border border-[#8C8472] bg-white px-3 text-sm outline-none"
                        />
                        {errors.name ? (
                          <p id="name-error" className="mt-2 text-xs text-[#B42318]">
                            {errors.name}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <label htmlFor="email" className="text-sm">
                          Email
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(event) => update("email", event.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "email-error" : "email-help"}
                          className="mt-2 h-11 w-full border border-[#8C8472] bg-white px-3 text-sm outline-none"
                        />
                        {errors.email ? (
                          <p id="email-error" className="mt-2 text-xs text-[#B42318]">
                            {errors.email}
                          </p>
                        ) : (
                          <p id="email-help" className="mt-2 text-xs text-[#6B6457]">
                            Dipakai untuk membalas brief.
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="company" className="text-sm">
                          Perusahaan <span className="text-[#6B6457]">(opsional)</span>
                        </label>
                        <input
                          id="company"
                          type="text"
                          value={data.company}
                          onChange={(event) => update("company", event.target.value)}
                          className="mt-2 h-11 w-full border border-[#8C8472] bg-white px-3 text-sm outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div>
                    <h2 className="text-xl tracking-[-0.02em]">Tinjau brief</h2>
                    <dl className="mt-6 divide-y divide-[#D9D2C4] border-y border-[#D9D2C4] text-sm">
                      {[
                        { label: "Jenis", value: optionLabel(projectTypes, data.type), step: 0 },
                        { label: "Anggaran", value: optionLabel(budgets, data.budget), step: 1 },
                        { label: "Waktu", value: optionLabel(timelines, data.timeline), step: 1 },
                        {
                          label: "Tambahan",
                          value:
                            data.addons
                              .map((value) => addonOptions.find((option) => option.value === value)?.label)
                              .filter(Boolean)
                              .join(", ") || "Tidak ada",
                          step: 1,
                        },
                        { label: "Nama", value: data.name, step: 2 },
                        { label: "Email", value: data.email, step: 2 },
                        { label: "Perusahaan", value: data.company || "Tidak diisi", step: 2 },
                      ].map((row) => (
                        <div key={row.label} className="flex items-start justify-between gap-6 py-3">
                          <dt className="w-24 shrink-0 text-[#6B6457]">{row.label}</dt>
                          <dd className="flex-1">{row.value}</dd>
                          <button
                            type="button"
                            onClick={() => {
                              setErrors({});
                              setStep(row.step);
                            }}
                            className="text-xs text-[#6B6457] underline underline-offset-4 hover:text-[#15171A]"
                          >
                            Ubah
                          </button>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 border border-[#D9D2C4] p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6457]">
                        Gambaran
                      </p>
                      <p className="mt-2 text-sm leading-relaxed">{data.description}</p>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-[#6B6457]">
                      Ini demo. Mengirim brief tidak mengirim data ke mana pun.
                    </p>
                  </div>
                ) : null}

                <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#D9D2C4] pt-6">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={back}
                      className="inline-flex h-11 items-center border border-[#8C8472] px-5 text-sm transition-colors duration-150 ease-out hover:border-[#15171A]"
                    >
                      Kembali
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex h-11 items-center bg-[#14213D] px-5 text-sm text-[#F7F3EA] transition-colors duration-150 ease-out hover:bg-[#0C1528]"
                    >
                      Lanjut
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center bg-[#E4572E] px-5 text-sm text-[#15171A] transition-colors duration-150 ease-out hover:bg-[#F06A42]"
                    >
                      Kirim brief
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
