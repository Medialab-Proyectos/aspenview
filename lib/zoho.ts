/**
 * Zoho CRM Web-to-Lead forms behind the three tabs of the contact form.
 * Sources (sent by the client): note/zoho-webform-salesforce.html.txt, zoho-webform-discuss-project.html,
 * zoho-webform-find-talent.html. Zoho asked to keep unchanged, per form: the action/method, the hidden
 * xnQsjsdp / zc_gad / xmIwtLD / actionType / returnURL fields (different in each form), Lead Status and Lead Source,
 * the empty honeypot field and the analytics script. Option values must match Zoho's text exactly.
 */
export const ZOHO_ACTION = "https://crm.zoho.com/crm/WebToLeadForm";
/* anti-spam honeypot: must stay present and empty */
export const ZOHO_HONEYPOT = "aG9uZXlwb3Q";

export type ZohoForm = {
  id: string;
  hidden: Record<string, string>;
  analyticsSrc: string;
};

const base = (xnQsjsdp: string, xmIwtLD: string, leadSource: string) => ({
  xnQsjsdp,
  xmIwtLD,
  actionType: "TGVhZHM=",
  returnURL: "null",
  "Lead Status": "New Lead",
  "Lead Source": leadSource,
});

/* keyed by the contact form tab */
export const ZOHO_FORMS: Record<"project" | "talent" | "partner", ZohoForm> = {
  project: {
    id: "6718729000090673051",
    hidden: base(
      "2769fa6d519c62bc3c877c37bbacd7733877a93dab1acf5a139c6b115b724bb3",
      "1c904d4400075ea162ace01f04566b5dcd0643d829fe8bb66a857799b52f9b88d0eb5c33aa8f74d14231a8e0932f7dba",
      "Web Page - Discuss a Project",
    ),
    analyticsSrc:
      "https://crm.zohopublic.com/crm/WebFormAnalyticsServeServlet?rid=6d57465b17b0e16f1cf99df8d9a9f87d369b8bbc8c386aaa1abd6aac16a39e9e15bfb6c0b3aee4614927c0aa369fb3b5gid326dfc6227d00a4ce6e69262a496ba5bfd0dc0252308e060edd434057ba19980gidab9c65db1ff3cc965d7ccc3fd47917447b6b222b7517ee2608be9b808b1a24d0gid1a7398d415238d0023b2265da1f74c1ffe37651f39836f66674c600ea248f983&tw=bbd5e16805f74ecc6bcfb6c30e89f1f012c48bb08374e4346a62c1ab43debf7a&version=v2",
  },
  talent: {
    id: "6718729000090673067",
    hidden: base(
      "664691a3829f90ba5896caa390d999f6f9cc99066cc3ad85fcead8a160ab4b8b",
      "da59e21f4c6e82a0010c019593835f358cfd80bf34eaecf7ac82027cc4f44b48d2727ec8569ab3820668a2122a882ab5",
      "Web Page - Find Talent",
    ),
    analyticsSrc:
      "https://crm.zohopublic.com/crm/WebFormAnalyticsServeServlet?rid=81cc4ed0304cc45e53773bec19a51be2f3e4a640eabc87f5dc96a469e04073b2ceb542b76b273bd6822a2a242652d000gid0f4e4272e71d1e844257feddd36ceefc02eae553e7c5f14315cce267cff1d2b8gid55235b2ef1482f80856cef21289e7f4d876820f110616a7824d6903878bc6db1gidadffc70a11baac1ecd803e1505b76cfd0dd6c7d60ae9426178830769e50a74f5&tw=223e90967023c6506ccc5d3ca57da2162b0976055417532eeeebcc896768d236&version=v2",
  },
  partner: {
    id: "6718729000088286181",
    hidden: base(
      "70752c161b3b9df4b94e9c2c4a4c2dbdcc5de6d7e59ec2a9516c2822e635b0bb",
      "c3482a74013811891b88729bcd6af4b28d3f3da941be6903381cf8c09f8a286ae40d623e928dc56c69bf705d23368923",
      "Web Page - Salesforce Solutions",
    ),
    analyticsSrc:
      "https://crm.zohopublic.com/crm/WebFormAnalyticsServeServlet?rid=c688f28ab960b7515f3b16f99cd632fe877b9d8290dbe1fcefb95e2d2cc8856c118d3cd6afd0f1386e129d50c2a32b7bgid4afb41ca7f9ef9679168baf49ae5a5bd8d3318807d42c38c75b7f5e481ab2fd7gid8d685cb832e47297170cc21ecded165703533a3bbbb14ff211b7c6ea8fce78c5gid3052d7ab48612c0fdcb4901f92e42f13122793017a5c32ef54b225b897cbdbef&tw=a383a0ad0237f29fb22c5c36242e79c74f5beaae00da6ed4d62e1a764aacf7ed&version=v2",
  },
};

/* Discuss a project (LEADCF44) and Find talent (LEADCF45) picklists, verbatim from Zoho */
export const PROJECT_NEEDS = ["Software Engineering", "Data Engineering BI & AI", "Agentic Process Automation", "Customer Success", "Other"] as const;
export const TALENT_TYPES = ["Data Platforms", "Microsoft Ecosystem", "Modern Development Stacks", "Cybersecurity", "Customer Experience"] as const;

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
  projectNeed: "LEADCF44",
  talentType: "LEADCF45",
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
