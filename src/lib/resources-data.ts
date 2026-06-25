export type ResourceLinkType = "video" | "playlist" | "doc" | "tool" | "guide";

export type ResourceLink = {
  label: string;
  url: string;
  type: ResourceLinkType;
  source?: string;
};

export type ResourceSection = {
  heading: string;
  body: string;
};

export type ResourceItem = {
  slug: string;
  category: string;
  categorySlug: string;
  title: string;
  description: string;
  intro: string;
  sections: ResourceSection[];
  links: ResourceLink[];
};

export const RESOURCES: ResourceItem[] = [
  // ============ CAD & DESIGN ============
  {
    slug: "onshape-tutorials",
    category: "CAD & Design",
    categorySlug: "cad",
    title: "Onshape Tutorials",
    description: "From sketch to assembly in 30 minutes.",
    intro:
      "Onshape is the FTC-recommended cloud CAD platform — free for students, runs in any browser, and version-controls every change. This guide walks a rookie team from zero to a fully constrained drivetrain assembly.",
    sections: [
      {
        heading: "1. Get your team set up",
        body: "Create an Onshape EDU account at onshape.com/edu, then have your captain create a team workspace and invite members. Enable Versions and History so every change is reversible.",
      },
      {
        heading: "2. Master the Sketch environment",
        body: "Every part starts as a 2D sketch. Learn the four core constraints — coincident, horizontal/vertical, equal, and dimension — and always fully define your sketches (black lines = good).",
      },
      {
        heading: "3. Build your first part",
        body: "Extrude, Revolve, and Loft are the bread and butter. Use Linear Patterns for hole arrays (FTC chassis plates love these) and Mirror for symmetric parts.",
      },
      {
        heading: "4. Assemblies and mates",
        body: "Use Fastened, Revolute, and Slider mates instead of dragging parts into place. A properly mated assembly catches collisions before the build team cuts metal.",
      },
      {
        heading: "5. Import FTC parts into Onshape",
        body: "A unified FTC part library (including goBILDA, REV, and others) is available through PTC. Email FIRST@ptc.com to request access, then insert parts with the 'Insert from Other Document' tool — never re-model standard COTS parts.",
      },
    ],
    links: [
      {
        label: "Onshape Learning Center — Official Self-Paced Courses",
        url: "https://learn.onshape.com/",
        type: "doc",
        source: "Onshape",
      },
      {
        label: "Onshape for FTC — Full Playlist",
        url: "https://www.youtube.com/watch?v=XeKSzB664I4&list=PLzzC6YAuDFa0itfTtaMI98c3nBCGfFZGM",
        type: "playlist",
        source: "YouTube",
      },
    ],
  },
  {
    slug: "design-reviews",
    category: "CAD & Design",
    categorySlug: "cad",
    title: "Design Reviews",
    description: "Submit a CAD model for peer feedback.",
    intro:
      "Design reviews are the fastest way to catch mistakes before metal gets cut. The Kinect network runs structured peer reviews — here's how to prepare for and run one for your team.",
    sections: [
      {
        heading: "What makes a good review",
        body: "A useful review focuses on intent, constraints, and tradeoffs — not aesthetics. Reviewers should ask 'why' before they suggest 'what'.",
      },
      {
        heading: "Prep checklist",
        body: "Bring a 1-pager: problem statement, design constraints (weight, space, power), 2-3 alternative concepts considered, and the chosen direction with reasoning.",
      },
      {
        heading: "Running the review",
        body: "Time-box to 30 minutes. 5 min context, 15 min CAD walkthrough, 10 min Q&A. Capture every action item in a shared doc.",
      },
      {
        heading: "After the review",
        body: "Close the loop in 48 hours — reply to every comment with 'changed', 'won't change because…', or 'investigating'. This builds trust for the next review.",
      },
    ],
    links: [
      {
        label: "FRC 1678 Citrus Circuits — Design Review Process",
        url: "https://www.citruscircuits.org/fall-workshops.html",
        type: "doc",
        source: "Citrus Circuits",
      },
      {
        label: "DECODE Late Season Strategy and Design Discussion",
        url: "https://www.youtube.com/watch?v=L4EoRAgW898",
        type: "video",
        source: "YouTube",
      },
      {
        label: "Kinect Design Review Submission Form",
        url: "mailto:reviews@kinect.org?subject=CAD%20Design%20Review%20Request",
        type: "tool",
        source: "Kinect",
      },
    ],
  },
  {
    slug: "mechanism-guides",
    category: "CAD & Design",
    categorySlug: "cad",
    title: "Mechanism Guides",
    description: "Proven intakes, lifts, and drivetrains.",
    intro:
      "Most FTC mechanisms have been built thousands of times. Start from a proven archetype, then customize. Here are the references the Kinect network keeps coming back to.",
    sections: [
      {
        heading: "Drivetrains",
        body: "Mecanum is fastest to build and learn. Tank with PTO is more reliable for heavy bots. Swerve is powerful but a season-long commitment — only attempt with experienced programmers.",
      },
      {
        heading: "Intakes",
        body: "Compliant wheel intakes work for almost any game piece. Use surgical tubing or 35-50A urethane rollers. Spacing should be ~80% of the game piece diameter.",
      },
      {
        heading: "Lifts and arms",
        body: "Cascade lifts maximize height per stage but need precise rigging. Virtual 4-bars keep an end-effector level. For arms, calculate stall torque before picking a motor.",
      },
    ],
    links: [
      {
        label: "FRC Designs — Encyclopedic Mechanism Reference",
        url: "https://www.frcdesigns.com/",
        type: "doc",
        source: "FRC Designs",
      },
      {
        label: "goBILDA Blog — Mechanism & Build Guides",
        url: "https://www.gobilda.com/blog/",
        type: "guide",
        source: "goBILDA",
      },
      {
        label: "FTC Tips and Tricks: Lifts and Linear Movement",
        url: "https://www.youtube.com/watch?v=gdyxrY-SNh4",
        type: "video",
        source: "YouTube",
      },
      {
        label: "JVN Mechanical Design Calculator",
        url: "https://www.chiefdelphi.com/t/paper-jvns-mechanical-design-calculator-2016/146281",
        type: "tool",
        source: "Chief Delphi",
      },
    ],
  },

  // ============ PROGRAMMING ============
  {
    slug: "ftc-sdk",
    category: "Programming",
    categorySlug: "programming",
    title: "FTC SDK Tutorials",
    description: "Get from blank project to TeleOp.",
    intro:
      "The FTC SDK is a Java/Kotlin codebase that runs on the Robot Controller. This guide gets a new programmer from cloning the SDK to a working TeleOp in one afternoon.",
    sections: [
      {
        heading: "1. Clone and import",
        body: "Fork the official FtcRobotController repo, clone in Android Studio, and confirm it builds. Never edit FtcRobotController/ — put your code in TeamCode/.",
      },
      {
        heading: "2. Hardware mapping",
        body: "Configure each motor, servo, and sensor in the Driver Station app first. The string name in code MUST match exactly — typos cause silent failures.",
      },
      {
        heading: "3. Your first TeleOp",
        body: "Extend OpMode (or LinearOpMode). In init(), grab hardware references. In loop(), read gamepad sticks and write motor powers. Add telemetry liberally.",
      },
      {
        heading: "4. Subsystems pattern",
        body: "As your robot grows, split code into subsystem classes (Drivetrain, Intake, Arm). Each owns its hardware and exposes high-level methods like 'driveToPose()' or 'intakeOn()'.",
      },
    ],
    links: [
      {
        label: "Official FTC Programming Resources",
        url: "https://ftc-docs.firstinspires.org/en/latest/programming_resources/index.html",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "FtcRobotController GitHub",
        url: "https://github.com/FIRST-Tech-Challenge/FtcRobotController",
        type: "tool",
        source: "GitHub",
      },
      {
        label: "Game Manual 0 — FTC Programming Section",
        url: "https://gm0.org/en/latest/docs/software/index.html",
        type: "doc",
        source: "GM0",
      },
      {
        label: "FTC Programming for Beginners — Full Playlist",
        url: "https://www.youtube.com/playlist?list=PLpytbFEB5mLcWxf6rOHqbmYjDi9BbK00o",
        type: "playlist",
        source: "YouTube",
      },
    ],
  },
  {
    slug: "autonomous-development",
    category: "Programming",
    categorySlug: "programming",
    title: "Autonomous Development",
    description: "Path planning, odometry, decisions.",
    intro:
      "Autonomous is where matches are won. This is the Kinect roadmap from your first 'drive forward 2 seconds' auto to full odometry-based path following.",
    sections: [
      {
        heading: "Stage 1 — Time-based",
        body: "setMotorPowers + sleep(). Fine for a single park or pre-load. Brittle the moment battery voltage changes.",
      },
      {
        heading: "Stage 2 — Encoder-based",
        body: "RUN_TO_POSITION on each drive motor. Reliable straight lines, decent turns with an IMU. This is the floor for any competitive team.",
      },
      {
        heading: "Stage 3 — Odometry + Road Runner",
        body: "Three dead wheels + Road Runner gives you continuous (x, y, heading) tracking. You can write 'go to (40, 12, 90°)' and trust it.",
      },
      {
        heading: "Decision making",
        body: "Use vision (AprilTags) for randomization. Branch your trajectory on the detected tag ID. Always have a fallback path if vision fails.",
      },
    ],
    links: [
      {
        label: "Road Runner Quickstart",
        url: "https://rr.brott.dev/docs/v1-0/installation/",
        type: "doc",
        source: "Road Runner",
      },
      {
        label: "Game Manual 0 — Odometry",
        url: "https://gm0.org/en/latest/docs/software/concepts/odometry.html",
        type: "doc",
        source: "GM0",
      },
      {
        label: "FIRST Tech Challenge — Tutorial 5: Tuning Road Runner 1.0",
        url: "https://www.youtube.com/watch?v=26ghjpkJwyM",
        type: "video",
        source: "YouTube",
      },
      {
        label: "PedroPathing — Alternative to Road Runner",
        url: "https://pedropathing.com/",
        type: "tool",
        source: "PedroPathing",
      },
    ],
  },
  {
    slug: "vision-systems",
    category: "Programming",
    categorySlug: "programming",
    title: "Vision Systems",
    description: "AprilTags, EasyOpenCV, and beyond.",
    intro:
      "Modern FTC vision is dominated by AprilTags — fiducial markers that give you pose with sub-cm accuracy. Here's how to add them to your robot.",
    sections: [
      {
        heading: "Pick your camera",
        body: "Logitech C270 is the cheap default. The Limelight 3A is plug-and-play but expensive. The phone's built-in camera works too with a wide-angle lens.",
      },
      {
        heading: "VisionPortal API",
        body: "Since SDK 8.2, the built-in VisionPortal handles AprilTag detection and TFLite together. You no longer need EasyOpenCV for basic detection.",
      },
      {
        heading: "Calibration",
        body: "Calibrate your camera once per season using the official FTC calibration tool. Bad calibration = poor pose estimates.",
      },
      {
        heading: "Use it in auto",
        body: "Detect the tag, get the relative pose, and use it to correct your odometry estimate before scoring. This dramatically improves first-cycle accuracy.",
      },
    ],
    links: [
      {
        label: "FTC Docs — Vision Portal",
        url: "https://ftc-docs.firstinspires.org/en/latest/apriltag/vision_portal/visionportal_overview/visionportal-overview.html",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "AprilTag Field Locations (Season Asset)",
        url: "https://ftc-docs.firstinspires.org/en/latest/apriltag/field_locations/field-locations.html",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "Limelight 3A FTC Documentation",
        url: "https://docs.limelightvision.io/docs/docs-limelight/getting-started/ftc",
        type: "doc",
        source: "Limelight",
      },
      {
        label: "Introduction to AprilTags and Vision for FTC Part 1",
        url: "https://www.youtube.com/watch?v=o0Q2wjg-c0o",
        type: "video",
        source: "YouTube",
      },
    ],
  },

  // ============ OUTREACH ============
  {
    slug: "sponsorship-templates",
    category: "Outreach",
    categorySlug: "outreach",
    title: "Sponsorship Packet Templates",
    description: "Editable decks for any team.",
    intro:
      "A sponsorship packet is the single most leveraged document your team owns. A good one funds your entire season; a bad one ends up in the recycling bin. Here's how to write one that works.",
    sections: [
      {
        heading: "The 60-second cover",
        body: "Page one: who you are, what you do, why you need money. Sponsors decide in under a minute whether to keep reading — make it count.",
      },
      {
        heading: "Quantify your impact",
        body: "Replace 'we do outreach' with '142 kids in three school districts attended our 2024 workshops, 38% of them girls'. Numbers earn trust.",
      },
      {
        heading: "Sponsorship tiers",
        body: "Three tiers max. Each tier should include logo placement, social mentions, and a tangible deliverable (team visit, demo at their office, etc.).",
      },
      {
        heading: "Follow up",
        body: "Send a thank-you within 48 hours of any meeting, even a no. Send a season recap PDF to every sponsor in March — that's how you renew.",
      },
    ],
    links: [
      {
        label: "FIRST Inspires — Fundraising Toolkit",
        url: "https://www.firstinspires.org/resource-library/fundraising-toolkit",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "Non-technical Documentation Template Pack",
        url: "https://www.chiefdelphi.com/t/non-technical-documentation-template-pack/404124",
        type: "doc",
        source: "Chief Delphi",
      },
      {
        label: "Nonprofit Fundraising: What Goes in a Sponsorship Package?",
        url: "https://www.youtube.com/watch?v=DXPXbfHvc3o",
        type: "video",
        source: "YouTube",
      },
    ],
  },
  {
    slug: "judging-prep",
    category: "Outreach",
    categorySlug: "outreach",
    title: "Judging Preparation",
    description: "Interview prep and engineering portfolios.",
    intro:
      "Awards at FTC events are decided in the judging room, not on the field. A 5-minute interview can win you Inspire — here's how to prepare.",
    sections: [
      {
        heading: "Engineering portfolio",
        body: "15 pages max. Include design process, technical challenges, key decisions with tradeoffs, and outreach metrics. Visual, scannable, dated.",
      },
      {
        heading: "The pit interview",
        body: "Every student should be able to answer: what does this robot do, why did you pick that mechanism, and what's your team's biggest win this season.",
      },
      {
        heading: "Award-specific prep",
        body: "Inspire = excellence across the board. Think = engineering portfolio quality. Connect = mentorship. Motivate = team culture. Tailor your story to the award.",
      },
    ],
    links: [
      {
        label: "FTC Game Manual Part 1 — Award Criteria",
        url: "https://www.firstinspires.org/resource-library/ftc/game-and-season-info",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "Award-Winning FTC Engineering Portfolios",
        url: "https://fc-robotics.org/award-winning-documents/",
        type: "doc",
        source: "Forgotten Coast Robotics",
      },
      {
        label: "FRC Judging: Maximizing Time & Content",
        url: "https://www.youtube.com/watch?v=zSiEL2yZSj0",
        type: "video",
        source: "YouTube",
      },
    ],
  },
  {
    slug: "outreach-planning",
    category: "Outreach",
    categorySlug: "outreach",
    title: "Outreach Planning",
    description: "Annual calendar templates and event playbooks.",
    intro:
      "Sustainable outreach is calendar-driven, not opportunistic. Pick 4-6 anchor events per year and execute them well, instead of saying yes to everything.",
    sections: [
      {
        heading: "Anchor events",
        body: "Identify yours: an elementary school robotics day, a public library demo, a Hour of Code week. Run the same event yearly so it compounds.",
      },
      {
        heading: "Measure what matters",
        body: "Track attendance, demographic breakdown, and follow-up interest (e.g., students who later joined FLL). Pure attendance is a vanity metric.",
      },
      {
        heading: "Document everything",
        body: "Photos with releases, attendance lists, partner contact info. Future captains will thank you, and judges will love it.",
      },
    ],
    links: [
      {
        label: "FIRST Outreach Resource Library",
        url: "https://www.firstinspires.org/resource-library?flagship=ftc",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "FTC Outreach Overview — FIRST Community Docs",
        url: "https://www.firstcommunitydocs.com/outreach/overview/",
        type: "doc",
        source: "FIRST Community Docs",
      },
    ],
  },

  // ============ TEAM MANAGEMENT ============
  {
    slug: "recruitment-guides",
    category: "Team Management",
    categorySlug: "team",
    title: "Recruitment Guides",
    description: "Find and onboard the right students.",
    intro:
      "The team you recruit in September determines what you build in February. Recruit broadly, onboard intentionally, and don't filter for prior experience.",
    sections: [
      {
        heading: "Where to recruit",
        body: "Don't just stand at the club fair. Talk to art, theater, and business teachers — those students often become your best outreach, electrical, and strategy leads.",
      },
      {
        heading: "First-month onboarding",
        body: "Pair every new member with a returner. Run a 'mini build' (a basic drivetrain in 2 weeks) so everyone has touched a robot before kickoff.",
      },
      {
        heading: "Retention",
        body: "Most attrition happens in October. Combat it with social events, clear roles by week 3, and a single 'why we're here' moment per month.",
      },
    ],
    links: [
      {
        label: "FIRST Inspires — Team Sustainability",
        url: "https://www.firstinspires.org/resource-library/ftc/team-management-resources",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "Create a FIRST Tech Challenge Team — Official Walkthrough",
        url: "https://www.youtube.com/watch?v=4vZFa5fG9Bk",
        type: "video",
        source: "YouTube",
      },
    ],
  },
  {
    slug: "leadership-resources",
    category: "Team Management",
    categorySlug: "team",
    title: "Leadership Resources",
    description: "Captain handbooks and meeting structures.",
    intro:
      "Being a captain is a different skill from being a great engineer. These are the rituals and structures the strongest teams in the Kinect network use.",
    sections: [
      {
        heading: "Weekly cadence",
        body: "30-minute leadership sync on Monday. Full-team standup at the start of every build session. Friday demo — every subteam shows progress.",
      },
      {
        heading: "Decision log",
        body: "Every meaningful decision goes in a shared doc with date, options considered, and owner. This is how you avoid 're-deciding' the same thing in March.",
      },
      {
        heading: "Conflict resolution",
        body: "Disagree-and-commit beats consensus paralysis. Captains break ties; mentors only step in for safety or culture issues.",
      },
    ],
    links: [
      {
        label: "FRC 1678 Captain's Handbook (adaptable)",
        url: "https://www.citruscircuits.org/fall-workshops.html",
        type: "doc",
        source: "Citrus Circuits",
      },
      {
        label: "Effective Team Meetings — Atlassian Playbook",
        url: "https://www.atlassian.com/team-playbook",
        type: "guide",
        source: "Atlassian",
      },
    ],
  },
  {
    slug: "sustainability-planning",
    category: "Team Management",
    categorySlug: "team",
    title: "Sustainability Planning",
    description: "Keep your team strong year after year.",
    intro:
      "Most FTC teams die when their founding captain graduates. Sustainability is about transferring knowledge, funding, and culture before that happens.",
    sections: [
      {
        heading: "Knowledge transfer",
        body: "Document everything in one wiki — Notion, Confluence, or a shared Google Drive with strict naming. If it lives in someone's head, it's already lost.",
      },
      {
        heading: "Pipeline",
        body: "Always have a junior shadowing every senior role. By February, the junior should be running the meeting while the senior watches.",
      },
      {
        heading: "Funding cushion",
        body: "Aim for one full season of operating budget in the bank. This is what gets you through a sponsor pulling out unexpectedly.",
      },
    ],
    links: [
      {
        label: "FIRST — Team Sustainability Guide",
        url: "https://www.firstinspires.org/resource-library/ftc/team-management-resources",
        type: "doc",
        source: "FIRST",
      },
      {
        label: "FIRST Team 5985 — Championship Impact Presentation 2025",
        url: "https://www.youtube.com/watch?v=uSAGKEFtf-w",
        type: "video",
        source: "YouTube",
      },
    ],
  },
];

export function getResource(slug: string) {
  return RESOURCES.find((r) => r.slug === slug);
}

export function getResourcesByCategory(categorySlug: string) {
  return RESOURCES.filter((r) => r.categorySlug === categorySlug);
}