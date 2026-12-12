"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import Link from "@/components/i18n/LocaleLink";
import { ROUTES } from "@/lib/routes";
import {
  AGENTS,
  APPROACHES,
  CHALLENGES,
  F,
  GOALS,
  NOT_SURE,
  PROJECT_NEEDS,
  SOLUTIONS,
  TALENT_TYPES,
  ZOHO_ACTION,
  ZOHO_FORMS,
  ZOHO_HONEYPOT,
  matchOption,
  submitToZoho,
  type Challenge,
} from "@/lib/zoho";
import styles from "./Contact.module.css";
import Snackbar, { type SnackState } from "./Snackbar";
import { trackEvent } from "@/lib/analytics";

import { T } from "@/components/i18n/T";
import { useT } from "@/components/i18n/LangProvider";

const A = "/assets/contact";

/* Componente form (2579:23748): the three tabs swap the heading, intro and the dropdown (Dropdown form 1/2/3) */
const TABS = [
  {
    key: "project",
    label: "Discuss a project",
    title: "Let's Talk About Your Project",
    intro: "Tell us what you're working on and we'll connect you with the right experts.",
    question: "What are you looking to solve?",
    /* values must match the Zoho CRM picklist (LEADCF44) exactly */
    options: PROJECT_NEEDS,
  },
  {
    key: "talent",
    label: "Find talent",
    title: "Build Your Team",
    intro: "Find the expertise and delivery capacity you need.",
    question: "What kind of support are you looking for?",
    /* values must match the Zoho CRM picklist (LEADCF45) exactly */
    options: TALENT_TYPES,
  },
  {
    key: "partner",
    label: "Salesforce solutions",
    title: "Let's Explore a Partnership",
    intro: "Discover opportunities to collaborate and grow together.",
    question: "Which Salesforce Solution Are You Interested In?",
    /* Figma "Dropdown form 3" (2577:22818); values must match the Zoho CRM picklist (LEADCF38) exactly */
    options: SOLUTIONS,
    /* Figma "Dropdown country" (3067:52833), only on this tab */
    countries: ["Colombia", "Mexico", "Brazil", "Chile", "Peru", "Argentina", "Other"],
  },
] as const;

type Errors = Partial<Record<"firstName" | "lastName" | "email" | "company" | "country" | "topic" | "consent", string>>;
type Approach = (typeof APPROACHES)[number];
const CHALLENGE_KEYS = Object.keys(CHALLENGES) as Challenge[];

function Label({ htmlFor, children, required }: { htmlFor?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className={styles.label}>
      {children}
      {required &&<span className={styles.req}> *</span>}
    </label>
  );
}

function Select({
  id,
  options,
  value,
  onChange,
  invalid,
}: {
  id: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const listId = `${id}-list`;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const choose = (i: number) => {
    onChange(options[i]);
    setOpen(false);
  };

  return (
    <div className={styles.select} ref={ref}>
      <button
        id={id}
        type="button"
        className={`${styles.field} ${styles.selectBtn} ${invalid ? styles.invalid : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) return setOpen(true);
            setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
          } else if ((e.key === "Enter" || e.key === " ") && open) {
            e.preventDefault();
            choose(active);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        <span className={value ? undefined : styles.placeholderStrong}><T>{value || "Select an option"}</T></span>
        <img alt="" src={`${A}/${open ? "arrow-up" : "arrow-down"}.svg`} width={24} height={24} />
      </button>
      {open && (
        <ul id={listId} role="listbox" className={styles.options} aria-labelledby={id}>
          {options.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              className={`${styles.option} ${i === active ? styles.optionActive : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <T>{o}</T>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Check({
  checked,
  onChange,
  children,
  invalid,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  invalid?: boolean;
}) {
  return (
    <label className={`${styles.check} ${invalid ? styles.checkInvalid : ""}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={styles.checkBox} aria-hidden>
        <img alt="" src={`${A}/uncheck.svg`} width={24} height={24} />
      </span>
      <span>{children}</span>
    </label>
  );
}

/* UI Kit RadioButton/PC (3:3906): 24px circle icon + 8px gap + body copy */
function Radios({
  name,
  options,
  value,
  onChange,
  labelledBy,
}: {
  name: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  labelledBy: string;
}) {
  return (
    <div className={styles.radios} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((o) => (
        <label key={o} className={styles.radio}>
          <input type="radio" name={name} value={o} checked={o === value} onChange={() => onChange(o)} />
          <img alt="" src={`${A}/${o === value ? "radio-on" : "radio-off"}.svg`} width={24} height={24} />
          <span><T>{o}</T></span>
        </label>
      ))}
    </div>
  );
}

export default function ContactForm() {
  const tr = useT();
  const uid = useId();
  const [tab, setTab] = useState(0);
  const [topic, setTopic] = useState("");
  const [country, setCountry] = useState("");
  const [updates, setUpdates] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  /* UI Kit Snackbar shown after sending (Default = sent, Error = failed) */
  const [snack, setSnack] = useState<SnackState>(null);
  const closeSnack = useCallback(() => setSnack(null), []);
  /* Salesforce solutions tab: follow-up questions shown depending on the answers (Zoho LEADCF39..43) */
  const [approach, setApproach] = useState<Approach>("Specific Agent");
  const [agent, setAgent] = useState("");
  const [challenge, setChallenge] = useState<Challenge | "">("");
  const [useCase, setUseCase] = useState("");
  const [goal, setGoal] = useState("");
  const zohoForms = useRef<Partial<Record<keyof typeof ZOHO_FORMS, HTMLFormElement | null>>>({});
  const zohoFrame = useRef<HTMLIFrameElement>(null);
  const t = TABS[tab];
  const countries = "countries" in t ? t.countries : null;
  const isSf = t.key === "partner";
  const showApproach = isSf && topic === "Agentforce";
  const showAgent = showApproach && approach === "Specific Agent";
  const showAgentOther = showAgent && agent === "Other";
  const showChallenge = showApproach && approach === "Business Challenge";
  const showGoal = isSf && topic === NOT_SURE;

  const resetSf = () => {
    setApproach("Specific Agent");
    setAgent("");
    setChallenge("");
    setUseCase("");
    setGoal("");
  };

  /* C-09: the Salesforce tab adds the Country field. The other tabs keep that space free below the card, so the
     hero (and its cover background) stays the same height when switching tabs. Company is the same label + field
     shape as Country, so its height + the field gap is the space to hold. */
  const companyRef = useRef<HTMLDivElement>(null);
  const [reserve, setReserve] = useState(0);
  useLayoutEffect(() => {
    const el = companyRef.current;
    if (countries || !el) return setReserve(0);
    const measure = () => {
      const gap = parseFloat(getComputedStyle(el.parentElement!).rowGap) || 0;
      setReserve(Math.round(el.offsetHeight + gap));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [countries]);

  /* Deep links from CTAs elsewhere on the site prefill the form (Excel W/C 23 Nov: "depending where they come from,
     the form is prefilled"). /contact?tab=partner&solution=agentforce&agent=sdr-agent | &challenge=grow | &need=... */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const i = TABS.findIndex((x) => x.key === q.get("tab"));
    if (i < 0) return;
    setTab(i);
    const need = q.get("need");
    const opt = matchOption(TABS[i].options, q.get("solution") ?? need);
    if (TABS[i].key !== "partner") {
      if (opt) setTopic(opt);
      return;
    }
    const ag = matchOption(AGENTS, q.get("agent"));
    const ch = matchOption(CHALLENGE_KEYS, q.get("challenge") ?? need);
    if (ag || ch) {
      setTopic("Agentforce");
      setApproach(ag ? "Specific Agent" : "Business Challenge");
      if (ag) setAgent(ag);
      if (ch) setChallenge(ch);
    } else if (opt) {
      setTopic(opt);
    }
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Errors = {};
    if (!v("firstName")) next.firstName = "Please enter your first name.";
    if (!v("lastName")) next.lastName = "Please enter your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "Please enter a valid work email.";
    if (!v("company")) next.company = "Please enter your company.";
    if (countries && !country) next.country = "Please select your country.";
    if (!topic) next.topic = "Please select an option.";
    if (!consent) next.consent = "Please acknowledge the Privacy Policy to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("sending");
    setSnack(null);
    const failed = () => {
      setStatus("idle");
      setSnack({ kind: "error", title: "Message Not Sent", text: ["Something went wrong sending your message. Please try again in a moment."] });
    };

    /* Every tab sends a Zoho CRM lead through its own Web-to-Lead form. Only the questions visible at submit time
       are sent (the Salesforce tab has conditional follow-ups). */
    const zohoForm = zohoForms.current[t.key];
    if (!zohoForm || !zohoFrame.current) return failed();
    const fields: Record<string, string> = {
      [F.firstName]: v("firstName"),
      [F.lastName]: v("lastName"),
      [F.email]: v("email"),
      [F.company]: v("company"),
      [F.description]: v("details"),
    };
    if (t.key === "project") fields[F.projectNeed] = topic;
    if (t.key === "talent") fields[F.talentType] = topic;
    if (isSf) {
      fields[F.country] = country;
      fields[F.solution] = topic;
      if (showApproach) fields[F.approach] = approach;
      if (showAgent && agent) fields[F.agent] = agent;
      if (showAgentOther && v("agentOther")) fields[F.agentOther] = v("agentOther");
      if (showChallenge && challenge) fields[F.challenge] = challenge;
      if (showChallenge && useCase) fields[F.useCase] = useCase;
      if (showGoal && goal) fields[F.goal] = goal;
    }
    if (updates) fields[F.optIn] = "on";
    try {
      await submitToZoho(zohoForm, zohoFrame.current, fields);
      /* the form stays on screen, cleared, and the success snackbar confirms the message */
      formEl.reset();
      setTopic("");
      setCountry("");
      setUpdates(false);
      setConsent(false);
      resetSf();
      setStatus("idle");
      /* copy sent by the client, Dec 2026 */
      setSnack({
        kind: "success",
        title: "Thank You for Connecting With AspenView!",
        text: [
          "We've received your inquiry, and one of our experts will be in touch shortly to discuss your business needs and explore how we can help.",
          "We look forward to the conversation.",
        ],
      });
      /* GA4: one generate_lead per form sent. form_name tells the three forms apart; no personal data is included. */
      trackEvent("generate_lead", { form_name: t.label, lead_source: ZOHO_FORMS[t.key].hidden["Lead Source"], lead_topic: topic });
    } catch {
      failed();
    }
  };

  /* The three hidden Zoho forms (one per tab) + target iframe + Zoho web-form analytics, kept in the page as Zoho
     requires. The analytics scripts find their form by its name (WebToLeads<id>). */
  const zoho = (
    <>
      {(Object.entries(ZOHO_FORMS) as [keyof typeof ZOHO_FORMS, (typeof ZOHO_FORMS)[keyof typeof ZOHO_FORMS]][]).map(([key, zf], i) => (
        <form
          key={key}
          ref={(el) => {
            zohoForms.current[key] = el;
          }}
          id={`webform${zf.id}`}
          name={`WebToLeads${zf.id}`}
          action={ZOHO_ACTION}
          method="POST"
          acceptCharset="UTF-8"
          target="zoho-lead-frame"
          hidden
          aria-hidden
        >
          {Object.entries(zf.hidden).map(([k, val]) => (
            <input key={k} type="hidden" name={k} value={val} readOnly />
          ))}
          <input type="hidden" name="zc_gad" id={i === 0 ? "zc_gad" : undefined} defaultValue="" />
          <input type="text" name={ZOHO_HONEYPOT} defaultValue="" tabIndex={-1} autoComplete="off" style={{ display: "none" }} />
        </form>
      ))}
      <iframe ref={zohoFrame} name="zoho-lead-frame" title="Zoho" hidden tabIndex={-1} aria-hidden />
      <Script id="zoho-wf-flags" strategy="afterInteractive">
        {`window._wFa_ajax_will_be_replaced=false;window._wfa_fstprtcken=window._wfa_fstprtcken||{};${Object.values(ZOHO_FORMS)
          .map((zf) => `window._wfa_fstprtcken[${zf.id}]=true;`)
          .join("")}`}
      </Script>
      {Object.values(ZOHO_FORMS).map((zf, i) => (
        <Script key={zf.id} id={i === 0 ? "wf_anal" : `wf_anal_${zf.id}`} src={zf.analyticsSrc} strategy="afterInteractive" />
      ))}
    </>
  );

  return (
    <>
    {zoho}
    <Snackbar state={snack} onClose={closeSnack} />
    <form className={styles.card} onSubmit={onSubmit} noValidate style={reserve ? { marginBottom: reserve } : undefined}>
      <div className={styles.cardHead}>
        <p className={styles.cardEyebrow}><T>{"How can we help you?"}</T></p>
        <div className={styles.tabs} role="tablist" aria-label={tr("Type of inquiry")}>
          {TABS.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={i === tab}
              className={`${styles.tab} ${i === tab ? styles.tabActive : ""}`}
              onClick={() => {
                setTab(i);
                setTopic("");
                setCountry("");
                resetSf();
                setErrors((er) => ({ ...er, topic: undefined, country: undefined }));
              }}
            >
              <T>{x.label}</T>
            </button>
          ))}
        </div>
      </div>
      <img alt="" src={`${A}/line.svg`} className={styles.divider} />
      <div className={styles.intro}>
        <h2 className={styles.formTitle}><T>{t.title}</T></h2>
        <p className={styles.formIntro}><T>{t.intro}</T></p>
      </div>

      <div className={styles.fields}>
        <div className={styles.row}>
          <div className={styles.input}>
            <Label htmlFor={`${uid}-fn`} required><T>{"First name"}</T></Label>
            <input id={`${uid}-fn`} name="firstName" placeholder={tr("First name")} autoComplete="given-name" className={`${styles.field} ${errors.firstName ? styles.invalid : ""}`} aria-invalid={!!errors.firstName} />
            {errors.firstName && <p className={styles.error}><T>{errors.firstName}</T></p>}
          </div>
          <div className={styles.input}>
            <Label htmlFor={`${uid}-ln`} required><T>{"Last name"}</T></Label>
            <input id={`${uid}-ln`} name="lastName" placeholder={tr("Last name")} autoComplete="family-name" className={`${styles.field} ${errors.lastName ? styles.invalid : ""}`} aria-invalid={!!errors.lastName} />
            {errors.lastName && <p className={styles.error}><T>{errors.lastName}</T></p>}
          </div>
        </div>
        <div className={styles.input}>
          <Label htmlFor={`${uid}-em`} required><T>{"Work email"}</T></Label>
          <input id={`${uid}-em`} name="email" type="email" placeholder="name@company.com" autoComplete="email" className={`${styles.field} ${errors.email ? styles.invalid : ""}`} aria-invalid={!!errors.email} />
          {errors.email && <p className={styles.error}><T>{errors.email}</T></p>}
        </div>
        <div className={styles.input} ref={companyRef}>
          <Label htmlFor={`${uid}-co`} required><T>{"Company"}</T></Label>
          <input id={`${uid}-co`} name="company" placeholder={tr("Company name")} autoComplete="organization" className={`${styles.field} ${errors.company ? styles.invalid : ""}`} aria-invalid={!!errors.company} />
          {errors.company && <p className={styles.error}><T>{errors.company}</T></p>}
        </div>
        {countries && (
          <div className={styles.input}>
            <Label htmlFor={`${uid}-ct`} required><T>{"Country"}</T></Label>
            <Select
              id={`${uid}-ct`}
              options={countries}
              value={country}
              invalid={!!errors.country}
              onChange={(val) => {
                setCountry(val);
                setErrors((er) => ({ ...er, country: undefined }));
              }}
            />
            {errors.country && <p className={styles.error}><T>{errors.country}</T></p>}
          </div>
        )}
        <div className={styles.input}>
          <Label htmlFor={`${uid}-tp`} required>
            <T>{t.question}</T>
          </Label>
          <Select
            id={`${uid}-tp`}
            options={t.options}
            value={topic}
            invalid={!!errors.topic}
            onChange={(val) => {
              if (val !== topic) resetSf();
              setTopic(val);
              setErrors((er) => ({ ...er, topic: undefined }));
            }}
          />
          {errors.topic && <p className={styles.error}><T>{errors.topic}</T></p>}
        </div>
        {showApproach && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <p id={`${uid}-ap`} className={styles.label}><T>{"What Are You Looking For?"}</T></p>
            <Radios
              name={`${uid}-approach`}
              options={APPROACHES}
              value={approach}
              labelledBy={`${uid}-ap`}
              onChange={(val) => setApproach(val as Approach)}
            />
          </div>
        )}
        {showAgent && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <Label htmlFor={`${uid}-ag`}><T>{"Which Agent Are You Interested In?"}</T></Label>
            <Select id={`${uid}-ag`} options={AGENTS} value={agent} invalid={false} onChange={setAgent} />
          </div>
        )}
        {showAgentOther && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <Label htmlFor={`${uid}-ao`}><T>{"Please Specify the Agent"}</T></Label>
            <input id={`${uid}-ao`} name="agentOther" maxLength={255} placeholder={tr("Agent name or description")} className={styles.field} />
          </div>
        )}
        {showChallenge && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <Label htmlFor={`${uid}-ch`}><T>{"Which Business Challenge Are You Facing?"}</T></Label>
            <Select
              id={`${uid}-ch`}
              options={CHALLENGE_KEYS}
              value={challenge}
              invalid={false}
              onChange={(val) => {
                setChallenge(val as Challenge);
                setUseCase("");
              }}
            />
          </div>
        )}
        {showChallenge && challenge && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <Label htmlFor={`${uid}-uc`}><T>{"What Would You Like to Achieve?"}</T></Label>
            <Select id={`${uid}-uc`} options={CHALLENGES[challenge]} value={useCase} invalid={false} onChange={setUseCase} />
          </div>
        )}
        {showGoal && (
          <div className={`${styles.input} ${styles.reveal}`}>
            <Label htmlFor={`${uid}-gl`}><T>{"What Would You Like to Achieve?"}</T></Label>
            <Select id={`${uid}-gl`} options={GOALS} value={goal} invalid={false} onChange={setGoal} />
          </div>
        )}
        <div className={styles.input}>
          <Label htmlFor={`${uid}-dt`}><T>{isSf ? "Tell Us a Little More" : "Give us more details"}</T></Label>
          <textarea id={`${uid}-dt`} name="details" placeholder={tr("A few words about what you need...")} className={styles.textarea} />
        </div>
        <div className={styles.checks}>
          <Check checked={updates} onChange={setUpdates}><T>{"I'd like to receive insights and updates from AspenView. (Optional)"}</T></Check>
          <Check
            checked={consent}
            invalid={!!errors.consent}
            onChange={(val) => {
              setConsent(val);
              setErrors((er) => ({ ...er, consent: undefined }));
            }}
          ><T>{"By submitting, you acknowledge AspenView's "}</T><Link href={ROUTES.privacy}><T>{"Privacy Policy"}</T></Link><T>{" and the processing of your information to respond to your inquiry. *"}</T></Check>
          {errors.consent && <p className={styles.error}><T>{errors.consent}</T></p>}
        </div>
        <button type="submit" className={styles.submit} disabled={status === "sending"}>
          <span><T>{status === "sending" ? "Sending…" : "Let’s connect"}</T></span>
          <img alt="" src="/assets/icons/arrow-right-light.svg" width={24} height={24} />
        </button>
      </div>
    </form>
    </>
  );
}
