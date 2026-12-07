import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const services = [
  {
    slug: "web-app-development",
    name: "Web app development",
    category: "web_dev",
    shortDescription:
      "A thoughtful, production-ready web experience designed around your business.",
    longDescription:
      "From a focused launch page to a full commerce platform or internal dashboard, we design and build fast, accessible web applications around the way your team works. Every engagement includes a discovery session, a clear delivery plan, responsive implementation, and a guided handoff.",
    deliverables: [
      "Discovery and technical scope",
      "Responsive, accessible interface",
      "Production deployment and QA",
      "Documentation and handoff",
    ],
    deliveryType: "one_time",
    hasTiers: true,
    basePrice: null,
    tiers: [
      {
        name: "Landing Page",
        price: 25000,
        billingPeriod: "one_time",
        turnaroundTime: "2–3 weeks",
        features: [
          "One conversion-focused page",
          "Responsive design and implementation",
          "Contact form and analytics setup",
          "Launch support",
        ],
      },
      {
        name: "Full E-commerce Build",
        price: 90000,
        billingPeriod: "one_time",
        turnaroundTime: "6–8 weeks",
        features: [
          "Storefront and product catalog",
          "Cart and order management",
          "Content management setup",
          "Testing, deployment, and handoff",
        ],
      },
      {
        name: "Custom Dashboard",
        price: 65000,
        billingPeriod: "one_time",
        turnaroundTime: "5–7 weeks",
        features: [
          "Role-aware dashboard experience",
          "Data visualization and reporting",
          "API and database integration",
          "Deployment and team walkthrough",
        ],
      },
    ],
  },
  {
    slug: "ai-automation-agents",
    name: "AI automation & agents",
    category: "ai_automation",
    shortDescription:
      "Practical AI workflows that take repetitive work off your team's plate.",
    longDescription:
      "We connect modern language and vision models to your existing tools to automate content and video production, customer support, and internal workflows. Work starts with a small, measurable scope and includes review points so the final workflow stays useful, observable, and easy for your team to operate.",
    deliverables: [
      "Workflow discovery and success metrics",
      "Content or video pipeline automation, or chatbot development",
      "Human review and escalation paths",
      "Deployment, usage guide, and handoff",
    ],
    deliveryType: "one_time",
    hasTiers: false,
    basePrice: 40000,
    tiers: [],
  },
  {
    slug: "algorithmic-trading-systems",
    name: "Algorithmic trading systems",
    category: "trading_systems",
    shortDescription:
      "Research, backtesting, and engineering for systematic trading ideas.",
    longDescription:
      "Turn a documented trading hypothesis into a testable, maintainable system. We build research and backtesting tooling, data pipelines, and execution components with clear risk controls and transparent reporting. This is software engineering, not financial advice or a promise of returns.",
    deliverables: [
      "Strategy and data requirements review",
      "Backtesting and performance reporting",
      "Configurable risk controls",
      "Code, documentation, and deployment handoff",
    ],
    deliveryType: "one_time",
    hasTiers: false,
    basePrice: 125000,
    tiers: [],
  },
  {
    slug: "api-integration-backend",
    name: "API integration & backend services",
    category: "api_integration",
    shortDescription:
      "Reliable backend systems that connect your tools and keep data moving.",
    longDescription:
      "We build and integrate APIs, background workflows, and backend services that fit your existing stack. Engagements cover clear interface contracts, secure data handling, resilience for external dependencies, and useful operational documentation so your team can own the result.",
    deliverables: [
      "Architecture and integration plan",
      "API endpoints or third-party integrations",
      "Input validation and error handling",
      "Tests, deployment, and API documentation",
    ],
    deliveryType: "one_time",
    hasTiers: false,
    basePrice: 35000,
    tiers: [],
  },
  {
    slug: "maintenance-support-retainer",
    name: "Maintenance & support retainer",
    category: "maintenance",
    shortDescription:
      "A dependable engineering partner for updates, fixes, and small improvements.",
    longDescription:
      "Keep your software healthy with a monthly engineering retainer for dependency updates, monitoring, bug fixes, and a prioritized queue of small improvements. We agree on response expectations and available capacity up front, then share a concise monthly activity report.",
    deliverables: [
      "Monthly maintenance and dependency updates",
      "Bug triage and agreed support response",
      "Small improvements from a prioritized backlog",
      "Monthly activity and recommendations summary",
    ],
    deliveryType: "recurring",
    hasTiers: false,
    basePrice: 10000,
    tiers: [],
  },
];

async function main() {
  for (const serviceData of services) {
    const { tiers, ...data } = serviceData;
    const service = await prisma.service.upsert({
      where: { slug: data.slug },
      create: {
        ...data,
        deliverables: JSON.stringify(data.deliverables),
      },
      update: {
        ...data,
        deliverables: JSON.stringify(data.deliverables),
      },
    });

    for (const [sortOrder, tierData] of tiers.entries()) {
      await prisma.serviceTier.upsert({
        where: {
          serviceId_name: { serviceId: service.id, name: tierData.name },
        },
        create: {
          ...tierData,
          sortOrder,
          features: JSON.stringify(tierData.features),
          serviceId: service.id,
        },
        update: {
          ...tierData,
          sortOrder,
          features: JSON.stringify(tierData.features),
        },
      });
    }

    if (tiers.length) {
      await prisma.serviceTier.deleteMany({
        where: {
          serviceId: service.id,
          name: { notIn: tiers.map((tier) => tier.name) },
        },
      });
    } else {
      await prisma.serviceTier.deleteMany({ where: { serviceId: service.id } });
    }
  }

  console.log(`Seeded ${services.length} active services.`);
}

main()
  .catch((error: unknown) => {
    console.error("Service seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
