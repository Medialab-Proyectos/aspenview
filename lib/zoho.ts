/**
 * Zoho CRM Web-to-Lead form for the "Salesforce solutions" tab of the contact form.
 * Source: note/zoho-webform-salesforce.html.txt (sent by the client). Zoho asked to keep unchanged:
 * the action/method, the hidden xnQsjsdp / zc_gad / xmIwtLD / actionType / returnURL fields, Lead Status and
 * Lead Source, the empty honeypot field and the analytics script. Option values must match Zoho's text exactly.
 */
export const ZOHO_FORM_ID = "6718729000088286181";

export const ZOHO = {
  action: "https://crm.zoho.com/crm/WebToLeadForm",
  formId: `webform${ZOHO_FORM_ID}`,
  formName: `WebToLeads${ZOHO_FORM_ID}`,
  /* fixed hidden fields, sent with every lead */
  hidden: {
    xnQsjsdp: "70752c161b3b9df4b94e9c2c4a4c2dbdcc5de6d7e59ec2a9516c2822e635b0bb",
    xmIwtLD: "c3482a74013811891b88729bcd6af4b28d3f3da941be6903381cf8c09f8a286ae40d623e928dc56c69bf705d23368923",
    actionType: "TGVhZHM=",
    returnURL: "null",
    "Lead Status": "New Lead",
    "Lead Source": "Web Page - Salesforce Solutions",
  },
  /* anti-spam honeypot: must stay present and empty */
  honeypot: "aG9uZXlwb3Q",
  analyticsSrc:
    "https://crm.zohopublic.com/crm/WebFormAnalyticsServeServlet?rid=c688f28ab960b7515f3b16f99cd632fe877b9d8290dbe1fcefb95e2d2cc8856c118d3cd6afd0f1386e129d50c2a32b7bgid4afb41ca7f9ef9679168baf49ae5a5bd8d3318807d42c38c75b7f5e481ab2fd7gid8d685cb832e47297170cc21ecded165703533a3bbbb14ff211b7c6ea8fce78c5gid3052d7ab48612c0fdcb4901f92e42f13122793017a5c32ef54b225b897cbdbef&tw=a383a0ad0237f29fb22c5c36242e79c74f5beaae00da6ed4d62e1a764aacf7ed&version=v2",
} as const;

/* Field names (the form's `name` attributes) */
export const F = {
  firstName: "First Name",
  lastName: "Last Name",
  email: "Email",
  company: "Company",
  country: "Country",
  solution: "LEADCF38",
  approach: "LEADCF39",
  agent: "LEADCF41",
  agentOther: "LEADCF37",
  challenge: "LEADCF40",
  useCase: "LEADCF42",
  goal: "LEADCF43",
  description: "Description",
  optIn: "LEADCF56",
} as const;

/* ---- Option lists: values copied verbatim from the Zoho form ---- */
export const SOLUTIONS = ["Agentforce", "Data 360", "MuleSoft", "Slack", "I'm Not Sure Yet"] as const;
export const NOT_SURE = "I'm Not Sure Yet";

export const APPROACHES = ["Specific Agent", "Business Challenge"] as const;

export const AGENTS = [
  "SDR Agent",
  "Customer Service Agent",
  "Collections Agent",
  "Automatic Lead Qualification",
  "Renewals and Account Risk",
  "Pipeline Hygiene",
  "Service via WhatsApp",
  "Contact Center Deflection",
  "Service with Real Banking Execution",
  "Billing and Disputes",
  "Technology Help Desk",
  "Compliance Monitoring",
  "Your Customer's Customer Adoption",
  "Field Seller Copilot",
  "Segmentation and Campaigns",
  "Technical Response and Quoting",
  "Other",
] as const;

/* Business challenge -> its use cases (same grouping as the Use Cases section of the Salesforce page) */
export const CHALLENGES = {
  Grow: ["Sales Qualification", "Pipeline Intelligence", "Account Research", "Next-Best Action"],
  Serve: ["Customer Support", "Case Resolution", "Employee Support", "Voice Agents"],
  Run: ["Workflow Automation", "Approvals", "Operations", "Document Processing"],
  Enable: ["Knowledge Assistants", "Productivity", "Internal Support"],
  Protect: ["Compliance", "Monitoring", "Finance", "Risk"],
} as const;
export type Challenge = keyof typeof CHALLENGES;

export const GOALS = [
  "Improve Customer Experience",
  "Connect Systems and Data",
  "Improve Team Collaboration",
  "Automate Processes",
  "Other / Not Sure",
] as const;

/** Loose match for deep-link values (?solution=data360, ?agent=sdr-agent ...) against an option list */
export function matchOption<T extends string>(options: readonly T[], raw: string | null | undefined): T | undefined {
  if (!raw) return undefined;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const q = norm(raw);
  if (!q) return undefined;
  return options.find((o) => norm(o) === q) ?? options.find((o) => norm(o).startsWith(q));
}

/**
 * Posts the lead the same way the Zoho HTML form does (a real browser form POST), into a hidden iframe so the
 * visitor stays on the site and sees our own thank-you state. Resolves when the iframe loads (or after a timeout).
 */
export function submitToZoho(form: HTMLFormElement, iframe: HTMLIFrameElement, fields: Record<string, string>) {
  return new Promise<void>((resolve) => {
    form.querySelectorAll("[data-dynamic]").forEach((n) => n.remove());
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      input.setAttribute("data-dynamic", "");
      form.appendChild(input);
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    iframe.addEventListener("load", finish, { once: true });
    window.setTimeout(finish, 10000);
    form.submit();
  });
}
