import type { RoadmapUnit, WorldTrack } from "@/types/campaign";

interface ArcSpec {
  phase: string;
  difficulty: RoadmapUnit["difficulty"];
  arcTitle: string;
  themes: [string, string, string[]][];
}

function build100DaysForWorld(
  worldId: string,
  campusName: string,
  domain: string,
  arcs: ArcSpec[],
  hasDay1ZetaId = false,
  includeBotanyHobby = false
): RoadmapUnit[] {
  const units: RoadmapUnit[] = [];
  let dayNum = 1;

  for (const arc of arcs) {
    for (const [title, subtitle, skills] of arc.themes) {
      if (dayNum > 100) break;
      const isDay1Zeta = dayNum === 1 && hasDay1ZetaId;
      const isBuiltInDay = dayNum <= 5;
      const prevTitle = units[dayNum - 2]?.title;
      const prereqNote =
        dayNum > 1
          ? `SCAFFOLDING REQUIREMENT: This is Day ${dayNum} of 100 at ${campusName}. Explicitly build upon concepts mastered in Day ${dayNum - 1} (${prevTitle}) while introducing "${title}".`
          : `SCAFFOLDING REQUIREMENT: This is Day 1 of 100 at ${campusName}. Introduce the core campus investigation workflow and foundational concepts.`;

      const botanyNote = includeBotanyHobby
        ? " Also weave in a cozy Campus Park garden botany hobby side-quest or clue (connecting plant science to the day's math/security theme)."
        : "";

      units.push({
        id: isDay1Zeta ? "day-1-zeta-vortex" : `${worldId}-day-${dayNum}`,
        worldId,
        order: dayNum,
        phaseLabel: arc.phase,
        prerequisiteDay: dayNum > 1 ? dayNum - 1 : undefined,
        title: isDay1Zeta ? "Day 1: Operation Zeta Vortex" : `Day ${dayNum}: ${title}`,
        subtitle: isDay1Zeta
          ? "Prime Cryptography, Navier-Stokes Cooling & Red Team Breach"
          : subtitle,
        domain,
        estimatedMinutes: dayNum % 5 === 0 ? 60 : 50,
        difficulty: arc.difficulty,
        skills,
        promptSeed: `${prereqNote} Focus on ${subtitle}.${botanyNote} Include cross-location clues across Office, Security SOC, Math Lab, Water Cooler, Cafeteria, Campus Park, and a Boardroom synthesis defense.`,
        isBuiltIn: isBuiltInDay,
      });
      dayNum++;
    }
  }

  // Pad cleanly to 100 days for secondary/custom worlds
  while (dayNum <= 100) {
    const tierIdx = Math.min(3, Math.floor((dayNum - 1) / 25));
    const phases = [
      { label: "Tier 1 · Foundations (Days 1–25)", diff: "Foundational" as const },
      { label: "Tier 2 · Applied Operations (Days 26–50)", diff: "Intermediate" as const },
      { label: "Tier 3 · Deep Synthesis (Days 51–75)", diff: "Advanced" as const },
      { label: "Tier 4 · Principal Mastery (Days 76–100)", diff: "Expert" as const },
    ];
    const phase = phases[tierIdx];
    const weekNum = Math.ceil(dayNum / 5);
    const isCapstone = dayNum % 5 === 0;
    const prevTitle = units[dayNum - 2]?.title ?? `Day ${dayNum - 1}`;

    units.push({
      id: `${worldId}-day-${dayNum}`,
      worldId,
      order: dayNum,
      phaseLabel: phase.label,
      prerequisiteDay: dayNum - 1,
      title: isCapstone
        ? `Day ${dayNum}: Week ${weekNum} Boardroom Capstone`
        : `Day ${dayNum}: ${domain} Mission #${dayNum}`,
      subtitle: isCapstone
        ? `Cumulative synthesis defense combining Days ${dayNum - 4}–${dayNum - 1}`
        : `Progressive ${phase.diff.toLowerCase()} scenario building on Day ${dayNum - 1}`,
      domain,
      estimatedMinutes: isCapstone ? 60 : 50,
      difficulty: phase.diff,
      skills: [
        `${domain} Deduction`,
        "Multi-Source Inference",
        isCapstone ? "Executive Synthesis Defense" : "Applied Systems Analysis",
      ],
      promptSeed: `SCAFFOLDING REQUIREMENT: Day ${dayNum} of 100 at ${campusName}. Explicitly build upon ${prevTitle}. Make this a challenging ${
        isCapstone ? 60 : 50
      }-minute ${phase.diff.toLowerCase()} RPG workday with 3 side quests, coworker gossip (1 red herring), and cross-referenced Boardroom boss questions.`,
    });
    dayNum++;
  }

  return units;
}

// 100 HANDCRAFTED, PROGRESSIVELY SCAFFOLDED DAYS:
// Math with AI & Frontier Discoveries + Ethical Red Team Cybersecurity + Campus Park Botany Hobby!
const WORLD_1_MATH_AI_REDTEAM_BOTANY: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "Red Team Recon, Core Math & Campus Garden Roots",
    themes: [
      ["Operation Zeta Vortex", "Prime Cryptography, Navier-Stokes Cooling & Red Team Breach", ["RSA Entropy", "Reynolds Turbulence", "Red Team Triage", "Garden Orientation"]],
      ["OSINT Footprint & Fibonacci Spirals", "Passive Recon, Public Metadata & Phyllotaxis Math in Campus Sunflowers", ["OSINT Recon", "Fibonacci & Golden Angle", "Botany: Phyllotaxis"]],
      ["Port Scanning & Graph Degree", "TCP/UDP Discovery, Attack Surface Graphs & Root Network Branching", ["Port Enumeration", "Graph Degree", "Botany: Root Topology"]],
      ["Bitwise XOR & Chlorophyll Spectra", "Binary Logic, XOR Obfuscation & Light Absorption Curves in Park Leaves", ["XOR Analysis", "Wave Spectra Math", "Botany: Photosynthesis"]],
      ["Week 1 Capstone: Perimeter Recon", "Synthesizing Red Team Recon, Graph Math & Garden Telemetry", ["Red Team Reporting", "Graph Synthesis", "Boardroom Debrief"]],
      ["Modular Clocks & Cipher Breaks", "Modular Arithmetic, Classical Ciphers & Automated Pattern Search", ["Modular Math", "Frequency Attacks", "AI Pattern Heuristics"]],
      ["Hash Cracking & Entropy Budgets", "Password Entropy, Salting & Soil pH Logarithmic Scales (pH = -log[H+])", ["Hashcat Math", "Logarithms", "Botany: Soil pH"]],
      ["SQL Injection & Boolean Logic", "Truth Tables, Auth Bypass Payloads & Parameterized Defenses", ["Red Team Web SQLi", "Boolean Algebra", "Input Validation"]],
      ["XSS, DOM Trees & Plant Taxonomy", "Cross-Site Scripting, Tree Traversal & Dichotomous Leaf Classification", ["DOM XSS", "Tree Data Structures", "Botany: Leaf Taxonomy"]],
      ["Week 2 Capstone: Web App Raid", "Full Red Team Web Engagement + Logarithmic Math Synthesis", ["Web Exploitation", "Logarithmic Reasoning", "Boardroom Debrief"]],
      ["DNS Enumeration & Shannon Entropy", "Subdomain Takeovers, High-Entropy Tunneling & Information Bits", ["DNS Red Teaming", "Shannon Entropy", "Signal vs Noise"]],
      ["Evil Twin Cafeteria Wi-Fi", "Rogue Access Points, Captive Portals & Signal Attenuation (1/r²)", ["Wi-Fi Red Team", "Inverse-Square Law", "Phishing Defense"]],
      ["Linux PrivEsc & Permission Bits", "SUID Binaries, Octal Bitmasks & Mycorrhizal Nutrient Sharing", ["Linux Red Team", "Octal/Binary Math", "Botany: Mycorrhizae"]],
      ["Linear Algebra for AI Vectors", "Dot Products, Cosine Similarity & Embedding Search in SOC Logs", ["Vector Geometry", "AI Embeddings", "Log Clustering"]],
      ["Week 3 Capstone: Internal Pivot", "From Cafeteria Wi-Fi Foothold to Vector-Assisted Log Evasion", ["Lateral Movement", "Vector Math", "Boardroom Debrief"]],
      ["Bayes' Theorem & Alert Evasion", "Base-Rate Fallacy, Stealthy Red Team Timing & False-Positive Cloaking", ["Bayes' Theorem", "Stealth Operations", "SIEM Evasion"]],
      ["RFID 125kHz Cloning & Stomata", "Physical Badge Cloning, RF Induction & Plant Stomatal Gas Exchange", ["Physical Red Team", "EM Induction", "Botany: Stomata"]],
      ["SSRF & Internal Graph Pivoting", "Server-Side Request Forgery, Adjacency Matrices & Cloud Metadata", ["SSRF Exploitation", "Matrix Reachability", "Cloud Red Team"]],
      ["Gradient Descent in the Math Lab", "Derivatives, Loss Landscapes & How AI Optimizers Find Solutions", ["Calculus Gradients", "AI Optimization", "Local Minima"]],
      ["Week 4 Capstone: Campus Infiltration", "Physical + Cloud Red Team Chain Backed by Matrix & Gradient Math", ["Kill-Chain Design", "Gradient Intuition", "Boardroom Debrief"]],
      ["IDOR & Combinatorial ID Spaces", "Insecure Direct Object Refs, Permutation Counting & UUID Entropy", ["API Red Team", "Combinatorics", "Access Control"]],
      ["Timing Side-Channels & Variance", "Latency Oracles, T-Tests & Statistical Hypothesis Testing", ["Timing Attacks", "Statistics & Variance", "Constant-Time Code"]],
      ["Mendelian Ratios & Genetic Fuzzing", "Probability Trees, Evolutionary Fuzzing & Heritage Seed Crosses", ["Evolutionary Fuzzing", "Probability Trees", "Botany: Genetics"]],
      ["JWT Forgery & Modular Inverses", "Token Manipulation, None-Alg Bugs & Extended Euclidean Algorithm", ["Auth Red Team", "Modular Inverses", "Token Security"]],
      ["Tier 1 Mastery: Red Team Foundations", "Full 25-Day Synthesis Across Math, AI Basics, Red Team & Park Garden", ["Tier 1 Mastery", "Red Team Debrief", "Boardroom Defense"]],
    ],
  },
  {
    phase: "Tier 2 · Applied Operations (Days 26–50)",
    difficulty: "Intermediate",
    arcTitle: "AI-Assisted Discovery, Network Pivoting & Fluid/Bio Math",
    themes: [
      ["Matrix Eigenvalues & PageRank Recon", "Eigenvectors, High-Value Target Discovery & Active Directory Paths", ["Eigenvalues", "AD Attack Paths", "Graph Centrality"]],
      ["AI Proof Assistants (Lean Intuition)", "Formal Logic, Automated Theorem Proving & Verifying Exploit Preconditions", ["AI Theorem Proving", "Formal Logic", "Invariant Checking"]],
      ["Prompt Injection Red Teaming", "Indirect Prompt Injection, Context Hijacking & Token Probabilities", ["AI Red Teaming", "Softmax Probabilities", "LLM Guardrails"]],
      ["Navier-Stokes & Xylem Sap Flow", "Pipe Reynolds Numbers, Capillary Action & Spoofed Cooling Telemetry", ["Fluid Dynamics", "IoT Red Team", "Botany: Xylem Flow"]],
      ["Week 6 Capstone: AI Copilot Hijack", "Red Teaming an Internal Math-AI Assistant + Fluid Telemetry Spoof", ["LLM Security", "Fluid Forensics", "Boardroom Debrief"]],
      ["Batch-GCD RSA Exploitation", "Weak HRNG Entropy, Euclid's GCD & Harvesting Shared Prime Factors", ["Crypto Red Team", "Number Theory", "Entropy Auditing"]],
      ["Neural Network Backpropagation", "Chain Rule, Gradient Flow & Spotting Poisoned Training Sets", ["Chain Rule", "Data Poisoning", "ML Security"]],
      ["Active Directory Kerberoasting", "Kerberos Tickets, RC4 Weaknesses & Offline Cracking Math", ["AD Red Team", "Cipher Complexity", "Credential Defense"]],
      ["Botanical Alkaloids & Chemical Graphs", "Molecular Graph Isomorphism, Smiles Strings & AI Drug/Plant Discovery", ["Graph Isomorphism", "AI Chemistry", "Botany: Phytochemistry"]],
      ["Week 7 Capstone: Domain Admin Sprint", "From Kerberoasting to Poisoned Math-Lab AI Model Analysis", ["Enterprise Red Team", "ML Integrity", "Boardroom Debrief"]],
      ["Attention Mechanisms & Matrix Ops", "Query-Key-Value Dot Products, Scaling Factors & Context Window Attacks", ["Transformer Math", "Context Overflow", "AI Architecture"]],
      ["C2 Beaconing & Fourier Jitter", "Command-and-Control Traffic, FFT Periodicity & Jitter Math", ["Red Team C2", "Fourier Intuition", "Traffic Analysis"]],
      ["Differential Equations & Pest Cycles", "Lotka-Volterra Dynamics, Garden Pollinator Balance & Botnet Spread", ["ODE Modeling", "Epidemic/Botnet Math", "Botany: Pollinators"]],
      ["Memory Corruption & Stack Math", "Hex Offsets, Buffer Boundaries & ASLR Entropy Calculations", ["Binary Red Team", "Hex Arithmetic", "Memory Protections"]],
      ["Week 8 Capstone: Stealth C2 Audit", "Evading Fourier Beaconing Detectors While Modeling Botnet Growth", ["Stealth Red Team", "Fourier & ODEs", "Boardroom Debrief"]],
      ["Monte Carlo Tree Search (AlphaZero)", "UCB1 Exploration-Exploitation & AI Automated Exploit Planning", ["MCTS & Game AI", "Probability Bounds", "Automated Pentesting"]],
      ["ECDSA Nonce Reuse Heist", "Elliptic Curve Algebra, Modular Subtraction & Private Key Extraction", ["Elliptic Curves", "Crypto Exploitation", "Signature Forensics"]],
      ["Circadian Rhythms & Sine Waves", "Trigonometric Phase Shifts, Heliotropism & Time-Based Firewall Rules", ["Trigonometry", "Schedule Bypass", "Botany: Heliotropism"]],
      ["Adversarial Vision Perturbations", "L-Infinity Norms, Gradient Sign Attacks (FGSM) & Fooling Campus Cameras", ["Adversarial ML", "Vector Norms", "Physical AI Bypass"]],
      ["Week 9 Capstone: Adversarial Campus", "Combining Vision Evasion, ECDSA Math & MCTS Attack Planning", ["AI Red Team", "Elliptic Math", "Boardroom Debrief"]],
      ["Markov Chains & Credential Guessing", "Transition Probability Matrices, Smart Wordlists & Behavioral Detection", ["Markov Models", "Password Red Team", "UEBA Evasion"]],
      ["Container Escapes & Namespace Graphs", "Linux Cgroups, Capability Bits & Cloud Privilege Graphs", ["Cloud/Container Red Team", "Bitmask Logic", "Isolation Math"]],
      ["Soil Microbiome & Information Diversity", "Shannon Diversity Index, Garden Compost Balance & Network Telemetry", ["Shannon Index", "Data Sampling", "Botany: Soil Ecology"]],
      ["Symbolic AI & SAT Solvers (Z3)", "Constraint Solving, Reverse-Engineering License Keys & Automated Proofs", ["SAT/SMT Solvers", "Constraint Logic", "Reverse Engineering"]],
      ["Tier 2 Mastery: Applied Red Team & AI", "Full 50-Day Capstone Combining AI Discovery, Red Team Ops & Campus Flora", ["Tier 2 Mastery", "AI + Red Team", "Boardroom Defense"]],
    ],
  },
  {
    phase: "Tier 3 · Deep Synthesis (Days 51–75)",
    difficulty: "Advanced",
    arcTitle: "Frontier Math Discoveries, Deep Red Teaming & Complex Systems",
    themes: [
      ["Riemann Zeta Zeros & Prime Gaps", "Analytic Continuation Intuition, Prime Number Theorem & Crypto Myths", ["Riemann Hypothesis", "Prime Density", "Crypto Threat Models"]],
      ["Navier-Stokes Blow-Up & Singularities", "Vorticity Stretching, Turbulence Cascades & Supercomputer Stability", ["Navier-Stokes Math", "Chaos & Vorticity", "HPC Security"]],
      ["AI-Discovered Matrix Multiplication", "Tensor Rank (AlphaTensor Intuition), Strassen Speedups & GPU Side-Channels", ["AI Math Discovery", "Tensor Algebra", "GPU Security"]],
      ["Plant Vascular Fractals & Scaling Laws", "Fractal Dimension, Murray's Law in Leaf Veins & Optimal Mesh Networks", ["Fractal Geometry", "Network Resilience", "Botany: Leaf Venation"]],
      ["Week 11 Capstone: Frontier Lab Breach", "Protecting Breakthrough AI-Math Tensors From Nation-State Red Teams", ["APT Simulation", "Frontier Math", "Boardroom Debrief"]],
      ["Model Extraction & Query Budgets", "Stealing Black-Box AI Weights via Linear Systems & API Rate Math", ["AI Model Theft", "Linear Systems", "API Defense"]],
      ["Zero-Knowledge Proofs (ZK-SNARKs)", "Polynomial Commitments, Schwartz-Zippel Lemma & Verification Attacks", ["Zero-Knowledge Math", "Polynomials", "Protocol Auditing"]],
      ["Chaos Theory & Lorenz Attractors", "Lyapunov Exponents, Sensitive Dependence & Broken Chaos-Based Crypto", ["Chaos Dynamics", "Crypto Pitfalls", "Dynamical Systems"]],
      ["Seed Dispersal & Lévy Flights", "Heavy-Tailed Distributions, Dandelion Aerodynamics & Worm Propagation", ["Heavy-Tailed Math", "Network Worms", "Botany: Seed Flight"]],
      ["Week 12 Capstone: Protocol Breaker", "Exploiting Flawed Chaos Crypto & Defending ZK Verification Circuits", ["Advanced Crypto", "Chaos & ZK Math", "Boardroom Debrief"]],
      ["Diffusion Models & Stochastic Calculus", "Score Matching, Brownian Noise & Watermark Removal Red Teaming", ["Diffusion Math", "Stochastic Intuition", "AI Watermarking"]],
      ["BGP Hijacking & Internet Graph Theory", "Autonomous System Paths, Shortest-Path Poisoning & RPKI Math", ["Internet Red Team", "Shortest-Path Graphs", "Routing Security"]],
      ["Game Theory & Nash Equilibrium", "Payoff Matrices, Attacker-Defender Mixed Strategies & Deception", ["Game Theory", "Cyber Deception", "Strategic Math"]],
      ["Allelopathy & Chemical Warfare in Park", "Plant Chemical Signaling, Diffusion Equations & Honeypot Decoys", ["Reaction-Diffusion", "Honeypot Strategy", "Botany: Allelopathy"]],
      ["Week 13 Capstone: Strategic Deception", "Game-Theoretic Red vs Blue Engagement Across Campus & Cloud", ["Game Theory", "Red/Blue Strategy", "Boardroom Debrief"]],
      ["Graph Neural Networks & Code Auditing", "Message Passing on ASTs, AI Vulnerability Discovery & False Negatives", ["GNN Math", "AI Vuln Research", "Static Analysis"]],
      ["Hardware Power Analysis (DPA)", "Pearson Correlation, Hamming Weight Leakage & Smartcard Key Recovery", ["Hardware Red Team", "Correlation Math", "Side-Channel Defense"]],
      ["Ramsey Theory & AI Combinatorics", "Graph Coloring Bounds, Pattern Inevitability & Covert Channel Detection", ["Ramsey Theory", "Combinatorics", "Covert Channels"]],
      ["Plant Photoperiodism & Threshold Logic", "Phytochrome Switching, Hysteresis Loops & Resilient Alarm Design", ["Hysteresis Math", "Threshold Logic", "Botany: Flowering"]],
      ["Week 14 Capstone: Silicon & Graphs", "Hardware DPA Key Recovery + GNN-Assisted Vulnerability Hunting", ["Hardware + AI", "Statistical Forensics", "Boardroom Debrief"]],
      ["Reinforcement Learning & Reward Hacking", "Markov Decision Processes, Specification Gaming & Agent Red Teaming", ["RL & MDPs", "Agent Safety", "Reward Hacking"]],
      ["Homomorphic Encryption Intuition", "Computing on Ciphertexts, Noise Growth & Bootstrapping Tradeoffs", ["FHE Math", "Noise Budgets", "Privacy Crypto"]],
      ["Topology, Betti Numbers & Data Holes", "Persistent Homology, Detecting Hidden Clusters in Network Traffic", ["Topological Data", "Anomaly Geometry", "Threat Hunting"]],
      ["Grafting, Chimera Trees & Supply Chains", "Cambium Vascular Fusion, Dependency Injection & Software Bill of Materials", ["Supply Chain Red Team", "Dependency Graphs", "Botany: Grafting"]],
      ["Tier 3 Mastery: Frontier Research Siege", "Full 75-Day Synthesis of AI Math Discovery, APT Red Teaming & Botany", ["Tier 3 Mastery", "Frontier Synthesis", "Boardroom Defense"]],
    ],
  },
  {
    phase: "Tier 4 · Principal Mastery (Days 76–100)",
    difficulty: "Expert",
    arcTitle: "Post-Quantum Lattices, Autonomous AI Red Teaming & Grand Synthesis",
    themes: [
      ["Post-Quantum Lattices (LWE)", "Shortest Vector Problem, Learning With Errors & Lattice Basis Reduction", ["Lattice Crypto", "Linear Algebra", "Quantum Resistance"]],
      ["Shor's Algorithm & Period Finding", "Quantum Fourier Transform Intuition, Harvest-Now-Decrypt-Later Risks", ["Quantum Math", "QFT Intuition", "Migration Strategy"]],
      ["Autonomous AI Red Team Agents", "Tool-Use Sandboxing, Multi-Step Exploit Chains & Guardrail Audits", ["Agentic Red Team", "Sandbox Escapes", "AI Governance"]],
      ["Bonsai Pruning & Algorithmic Complexity", "Growth Constraints, Tree Balancing (AVL/Red-Black) & System Pruning", ["Balanced Trees", "Complexity Bounds", "Botany: Bonsai"]],
      ["Week 16 Capstone: Quantum Horizon", "Post-Quantum Migration & Autonomous Agent Containment Drill", ["Post-Quantum", "Agentic Security", "Boardroom Debrief"]],
      ["Mechanistic Interpretability", "Sparse Autoencoders, Circuit Tracing & Finding Backdoors in AI Weights", ["AI Interpretability", "Sparse Algebra", "Trojan Detection"]],
      ["Differential Privacy & Composition", "Epsilon-Delta Accounting, Reconstruction Attacks & Synthetic Data", ["Privacy Math", "Reconstruction Red Team", "Data Governance"]],
      ["Elliptic Curves & Birch-Swinnerton-Dyer", "L-Functions Intuition, Rational Points & Modern Cryptographic Curves", ["Millennium Math", "Elliptic Theory", "Curve Auditing"]],
      ["Old-Growth Carbon & Long-Horizon Risk", "Exponential Decay, Discounting Math & Multi-Decade Security Planning", ["Exponential Models", "Risk Quant", "Botany: Forest Carbon"]],
      ["Week 17 Capstone: Trojanned Observatory", "Uncovering a Backdoored Math-AI Model via Interpretability Circuits", ["AI Forensics", "Privacy Math", "Boardroom Debrief"]],
      ["Formal Verification of Crypto Code", "Hoare Logic, Loop Invariants & Proving Zero Memory-Safety Bugs", ["Formal Methods", "Program Proofs", "High-Assurance Code"]],
      ["P vs NP & Cryptographic Assumptions", "One-Way Functions, Reductions & Why Hard Problems Power Security", ["Complexity Theory", "Reductions", "Crypto Foundations"]],
      ["Purple Team Telemetry Economics", "ROC Curves, AUC Optimization & Maximizing Detection Per Dollar", ["ROC/AUC Math", "Purple Teaming", "Security Economics"]],
      ["Seed Vaults & Cryptographic Backups", "Shamir's Secret Sharing (Lagrange Polynomials) & Svalbard Redundancy", ["Shamir Secret Sharing", "Polynomials", "Botany: Seed Vaults"]],
      ["Week 18 Capstone: Unbreakable Vault", "Designing a Shamir-Split, Formally Verified Post-Quantum Archive", ["Crypto Architecture", "Formal Proofs", "Boardroom Debrief"]],
      ["Multi-Agent Game Dynamics", "Evolutionary Game Theory, Red-Blue Co-Evolution & Nash Convergence", ["Multi-Agent Math", "Co-Evolution", "Defense Strategy"]],
      ["Information-Theoretic Security", "One-Time Pads, Wiretap Channels & Physical-Layer Secrecy Capacity", ["Information Theory", "Channel Capacity", "Unconditional Security"]],
      ["AI Conjecture Generation", "Pattern Discovery in Knot Theory & Number Theory With Neural Guides", ["AI Conjectures", "Knot/Number Math", "Scientific Discovery"]],
      ["Botanical Biomimicry in Engineering", "Lotus Superhydrophobicity, Structural Geometry & Resilient Campus Design", ["Surface Physics", "Biomimicry", "Botany: Biomimicry"]],
      ["Week 19 Capstone: Grand Research Audit", "Defending Helios's AI-Assisted Conjecture Engine Against Full-Scope Red Team", ["Full-Scope Red Team", "AI Math Discovery", "Boardroom Debrief"]],
      ["Zero-Day Triage & Exploit Modeling", "CVSS Limitations, EPSS Probability Scoring & Patch Prioritization", ["Vuln Economics", "Probability Scoring", "Risk Triage"]],
      ["Cross-Domain Incident Synthesis", "Correlating Physical, Network, Cryptographic & AI Telemetry Under Pressure", ["Crisis Leadership", "Multi-Modal Forensics", "Systems Thinking"]],
      ["Designing Your Own Red Team Lab", "Building Safe Local Ranges, Threat Emulation & Automated Verification", ["Lab Architecture", "Threat Emulation", "Engineering Mastery"]],
      ["The Living Campus: Math, Cyber & Flora", "Unifying Network Graphs, Fluid Dynamics, AI Proofs & Ecological Balance", ["Systems Synthesis", "Interdisciplinary Math", "Botany: Urban Ecology"]],
      ["Day 100 Grand Finale: Chief Fellow Defense", "Ultimate 60-Minute Executive Boardroom Defense Across All 100 Days", ["Principal Mastery", "Grand Capstone", "Chief Fellow Rank"]],
    ],
  },
];

const SCIENCE_PHYSICS_ARCS: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "Classical Mechanics, Thermodynamics & Lab Chemistry",
    themes: [
      ["Pendulum & Resonance Lab", "Harmonic Motion, Damping & Structural Vibration", ["Simple Harmonic Motion", "Resonance", "Error Analysis"]],
      ["Ideal Gas Reactor", "PV=nRT, Pressure Anomalies & Valve Safety", ["Thermodynamics", "Gas Laws", "Root-Cause Deduction"]],
      ["Stoichiometry Spill", "Limiting Reagents, Molarity & Neutralization", ["Stoichiometry", "pH Equilibrium", "Lab Safety"]],
      ["Optics & Laser Bench", "Snell's Law, Refraction & Fiber-Optic Signal Loss", ["Optics", "Refractive Index", "Signal Attenuation"]],
      ["Week 1 Capstone: Quantum Wing Audit", "Synthesizing Mechanics, Gas Laws, Chemistry & Optics", ["Multi-Physics Deduction", "Boardroom Defense", "Experimental Design"]],
    ],
  },
];

const BIO_ECOLOGY_ARCS: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "Ecosystems, Genetics & Bio-Systems Modeling",
    themes: [
      ["Predator-Prey Collapse", "Lotka-Volterra Feedback Loops & Carrying Capacity", ["Population Dynamics", "Feedback Loops", "Ecological Modeling"]],
      ["Bioreactor pH Drift", "Enzyme Kinetics, Temperature Curves & Microbial Balance", ["Biochemistry", "Enzyme Activity", "Process Control"]],
      ["Watershed Runoff Trace", "Nutrient Cycles, Eutrophication & Sensor Sampling", ["Hydrology", "Nitrogen Cycle", "Field Forensics"]],
      ["Genetic Drift Island", "Hardy-Weinberg Equilibrium & Bottleneck Inference", ["Population Genetics", "Probability", "Evolutionary Inference"]],
      ["Week 1 Capstone: Eden Greenhouse Review", "Restoring a Closed-Loop Ecological Biosphere", ["Systems Ecology", "Data Synthesis", "Boardroom Defense"]],
    ],
  },
];

const LINUX_CLOUD_ARCS: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "Linux Internals, Containers, Cloud Networking & SRE",
    themes: [
      ["The Rogue Cron Daemon", "Linux Processes, Cron Persistence, Permissions & Systemd Forensics", ["Linux Permissions", "Cron Forensics", "Least Privilege"]],
      ["Container Namespace Escape", "Docker Isolation, Rootless Containers & Host Socket Mounts", ["Docker Security", "Linux Namespaces", "Container Hardening"]],
      ["Zero-Trust Firewall Mesh", "CIDR Subnets, Default-Deny Firewalls & Reverse Proxies", ["CIDR Math", "Cloud Security Groups", "Zero-Trust Ingress"]],
      ["Distributed Log Storm", "Exponential Backoff, Retry Storms & Queueing Stability", ["Distributed Systems", "Jittered Backoff", "SRE Resilience"]],
      ["Week 1 Capstone: Nebula Cloud Outage", "Synthesizing Linux Perms, Docker Isolation, CIDR & SRE Backoff", ["Cloud SRE Synthesis", "Incident Response", "Boardroom Defense"]],
    ],
  },
];

const VIBECODER_ARCS: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "UI Craft, Stateless JSON Studios, Auth Security & Shipping PWAs",
    themes: [
      ["The Broken Hero Redesign", "Design Systems, Visual Hierarchy, Responsive Grids & Escaping 'AI Slop'", ["UI/UX Craft", "WCAG Contrast", "Responsive Grids"]],
      ["Prompt-Driven JSON Studio", "Stateless Web Apps, Forgiving JSON Sanitizers & $0 Static Hosting", ["JSON Studios", "Sanitizers", "$0 Static Deploy"]],
      ["API Keys & Auth Leak Audit", "Client vs Server Secrets, NEXT_PUBLIC Traps & Supabase RLS", ["Client/Server Secrets", "Supabase RLS", "Safe VibeCoding"]],
      ["Core Web Vitals & Viral Launch", "LCP Speed, Layout Shift (CLS), OpenGraph Cards & PWA Installability", ["Web Performance", "OpenGraph SEO", "Android/Tablet PWA"]],
      ["Week 1 Capstone: Ship the Micro-SaaS", "Synthesizing Design Craft, $0 Stateless Architecture, Safe Auth & Launch", ["Demo Day Pitch", "Shipping Playbook", "Full-Stack VibeCoding"]],
    ],
  },
];

const FINANCE_STARTUP_ARCS: ArcSpec[] = [
  {
    phase: "Tier 1 · Foundations (Days 1–25)",
    difficulty: "Foundational",
    arcTitle: "Unit Economics, Compounding, Conversion Funnels & Asymmetric Risk",
    themes: [
      ["Unit Economics & Pricing", "Gross Margin, CAC vs LTV & Why Cheap Pricing Can Bankrupt You", ["LTV vs CAC", "Gross Margins", "Pricing Strategy"]],
      ["Compound Growth & Rule of 72", "Exponential Compounding, Inflation & Opportunity Cost", ["Rule of 72", "Compound Math", "Personal Finance"]],
      ["Conversion Funnels & Distribution", "Traffic × Conversion Rate × Price & Finding Real Buyers", ["Funnel Math", "Playable Demos", "Distribution"]],
      ["Expected Value & Risk Decisions", "Expected Value (EV), Asymmetric Bets & Avoiding Ruin", ["Expected Value", "Asymmetric Risk", "$0 Validation"]],
      ["Week 1 Capstone: Profitable Indie Launch", "Synthesizing Unit Economics, Compounding, Funnels & Asymmetric Risk", ["Zero-Burn Business", "Venture Pitch", "Indie Strategy"]],
    ],
  },
];

export const DEFAULT_WORLDS: WorldTrack[] = [
  {
    id: "world-cyber-math",
    name: "World 1: Math+AI, Red Team & Botany",
    campusName: "Helios Research Campus",
    domain: "Math with AI + Red Team Cyber + Garden Botany",
    description:
      "100 progressively scaffolded workdays blending frontier Math & AI discoveries, ethical Red Team cybersecurity, and Campus Garden botany. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-cyber-math",
      "Helios Research Campus",
      "Math with AI + Red Team + Botany",
      WORLD_1_MATH_AI_REDTEAM_BOTANY,
      true,
      true
    ),
  },
  {
    id: "world-physics-chem",
    name: "World 2: Physics & Chemistry Lab",
    campusName: "Quantum Engineering Campus",
    domain: "Physics + Chemistry",
    description:
      "100 progressive engineering & science workdays covering resonance, thermodynamics, stoichiometry, optics, and fluid dynamics. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-physics-chem",
      "Quantum Engineering Campus",
      "Physics + Chemistry",
      SCIENCE_PHYSICS_ARCS,
      false
    ),
  },
  {
    id: "world-bio-ecology",
    name: "World 3: Biology & Ecology",
    campusName: "Eden Biosphere Campus",
    domain: "Biology + Ecology",
    description:
      "100 progressive life-science workdays covering predator-prey cascades, enzyme kinetics, watershed ecology, and genetics. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-bio-ecology",
      "Eden Biosphere Campus",
      "Biology + Ecology",
      BIO_ECOLOGY_ARCS,
      false
    ),
  },
  {
    id: "world-linux-cloud",
    name: "World 4: Linux, Cloud & Systems Ops",
    campusName: "Nebula Cloud Campus",
    domain: "Linux + Cloud + Distributed SRE",
    description:
      "100 progressive infrastructure workdays covering Linux permissions, Docker isolation, CIDR firewalls, and distributed SRE resilience. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-linux-cloud",
      "Nebula Cloud Campus",
      "Linux + Cloud + Distributed SRE",
      LINUX_CLOUD_ARCS,
      false
    ),
  },
  {
    id: "world-vibecoder",
    name: "World 5: VibeCoder Web & AI Studio",
    campusName: "Prism Creative Campus",
    domain: "VibeCoding + Modern Web + AI Apps",
    description:
      "100 progressive builder workdays for shipping high-craft modern websites, stateless JSON studios, safe auth/RLS, fast PWAs, and AI web apps. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-vibecoder",
      "Prism Creative Campus",
      "VibeCoding + Modern Web + AI Apps",
      VIBECODER_ARCS,
      false
    ),
  },
  {
    id: "world-finance-startup",
    name: "World 6: Finance & Indie Startups",
    campusName: "Meridian Venture Campus",
    domain: "Finance + Economics + Startup Strategy",
    description:
      "100 progressive strategy workdays covering unit economics, compound growth, conversion funnels, expected value, and profitable solo launches. Days 1–5 are built in!",
    days: build100DaysForWorld(
      "world-finance-startup",
      "Meridian Venture Campus",
      "Finance + Economics + Startup Strategy",
      FINANCE_STARTUP_ARCS,
      false
    ),
  },
];

export function createCustomWorld(name: string, campusName: string, domain: string): WorldTrack {
  const id = `world-custom-${Date.now()}`;
  return {
    id,
    name: name.trim() || "Custom World",
    campusName: campusName.trim() || "Custom Research Campus",
    domain: domain.trim() || "Applied Science",
    description: `Custom 100-day scaffolded RPG curriculum for ${domain || "Applied Science"}.`,
    days: build100DaysForWorld(id, campusName || "Custom Campus", domain || "Applied Science", [], false),
  };
}

export interface PromptCustomization {
  worldName: string;
  dayNumber: number;
  prerequisiteDay?: number;
  topic: string;
  roleTitle: string;
  difficulty: string;
  targetMinutes: number;
  extraNotes: string;
}

export function buildGeneratorPrompt(custom: PromptCustomization): string {
  const scaffoldLine = custom.prerequisiteDay
    ? `This is **Day ${custom.dayNumber} of 100** in "${custom.worldName}". It MUST progressively scaffold on top of **Day ${custom.prerequisiteDay}** (briefly recalling a concept from Day ${custom.prerequisiteDay} in the opening memo and pushing deeper).`
    : `This is **Day ${custom.dayNumber} of 100** in "${custom.worldName}". Introduce the campus cleanly while still making the deductions genuinely challenging.`;

  return `You are the Lead Game Designer and Subject-Matter Architect for **Campus Quest — 3D Tech-Campus RPG Studio**.

Your job is to design an extensive, deeply engaging **${custom.targetMinutes}-minute interactive office RPG investigation** formatted as a single, strict, valid JSON object that hydrates a 3D interactive tech-campus web game.

${scaffoldLine}

================================================================
PHASE 1 — SHORT CALIBRATION INTERVIEW (DO THIS FIRST!)
================================================================
Before outputting the JSON, ask me 4 short, numbered questions to calibrate Day ${custom.dayNumber} (unless I say "generate immediately"):
1. Exact topic/skills focus (default: "${custom.topic}")
2. Player role & difficulty (default: "${custom.roleTitle}" — ${custom.difficulty})
3. Tone & office drama level (e.g., realistic tech thriller, playful campus satire, academic mystery)
4. Any specific concepts from Day ${custom.prerequisiteDay ?? 1}, Red Team techniques, AI-Math discoveries, or Campus Garden botany hobby details to weave in (default: "${custom.extraNotes || "None specified"}")

Once I answer (or say "go"), output ONLY the complete, valid JSON object inside a single \`\`\`json code block — no trailing commas, no comments, no truncated arrays.

================================================================
PHASE 2 — WORLD & QUALITY REQUIREMENTS (45–60 MIN DEPTH)
================================================================
The 3D game has 10 clickable campus locations. You MUST use these exact locationId strings:
- "office"         (Your Desk: Manila Case Folder, Workstation Monitor, Triage Clipboard, Campus Map)
- "boardroom"      (Executive Boardroom: High-stakes stakeholder questions & Final Boss Defense)
- "watercooler"    (Water Cooler Lounge: Coworker whispers, contradictions, red herrings)
- "cafeteria"      (Campus Cafeteria: Espresso counter, lunch gossip, side quests)
- "park"           (Campus Park & Gardens: Outdoor encounters, cozy botany hobby clues/side quests & big-picture synthesis riddles)
- "security_lab"   (Cybersecurity SOC & Server Room: Ethical Red Team engagements, firewall logs, packet captures, threat forensics)
- "math_lab"       (Applied Math & AI Research Lab: Frontier math discoveries, AI optimization/proofs, equations, probability, modeling)
- "chem_lab"       (Physics & Chemistry Wet Lab: Flasks, fume hood, periodic table, optical benches, pressure & stoichiometry telemetry)
- "bio_greenhouse" (Biology & Ecology Greenhouse: Sunlit conservatory, algae bioreactor, botanical specimen beds, watershed/genetics)
- "design_studio"  (VibeCoder Design & Ship Studio: Ultrawide live build display, color-swatch moodboard, mobile/tablet previews, product specs)

DESIGN RULES FOR CHALLENGING, 45–60 MINUTE GAMEPLAY:
1. **Inference & Cross-Location Deduction:** Never write trivial recall trivia! Questions must force the player to cross-reference clues from at least 2 sources (e.g., a Folder exhibit + a Terminal log + Cafeteria gossip + Park garden observation).
2. **Rich Mix of Question Types:** Include at least 12–14 encounters across all 4 supported mechanics:
   - "inference" (4-option multiple choice requiring logical deduction; set "correctIndex": 0..3)
   - "true_false" (subtle statement with a realistic trap; set "correctBoolean": true or false)
   - "multi_select" (select ALL valid root causes/anomalies; set "correctIndices": [0, 2])
   - "deduction_code" (player computes a number, port, prime factor, or short code; set "acceptedAnswers": ["..."])
3. **Side Quests, Office Gossip, Behavioral Psychology & Garden Botany:** Include at least 6 gossip entries across "watercooler", "cafeteria", and "park" (including 1 realistic red herring!) and 3 multi-step Side Quests. Every gossip entry MUST include a "psychology" object analyzing the speaker's hidden motive, cognitive bias, or social-engineering cue (e.g., confirmation bias, elicitation, deflective humor, contextual trust) so the player actively reads between the lines! Make sure at least one Park side quest teaches a genuine **botany / plant science** insight tied to the protagonist's garden hobby.
4. **Ethical Red Team Framing:** Keep all Red Team cybersecurity scenarios strictly authorized/educational (campus pentest, adversary emulation, purple-team defense).
5. **Boss Encounter:** Include at least 2 "boss" encounters in "boardroom" that synthesize the entire investigation.
6. **Real Educational Value:** Every encounter's "explanation" must clearly teach the underlying math, AI, Red Team, or botany principle.

================================================================
PHASE 3 — EXACT JSON SCHEMA CONTRACT
================================================================
{
  "schemaVersion": "1.0",
  "id": "day-${custom.dayNumber}-kebab-id",
  "campusName": "Helios Research Campus",
  "campaignTitle": "Day ${custom.dayNumber}: Compelling Operation Title",
  "subtitle": "Short evocative subtitle",
  "roleTitle": "${custom.roleTitle}",
  "domainTags": ["Math with AI", "Red Team", "Botany"],
  "estimatedMinutes": ${custom.targetMinutes},
  "difficulty": "${custom.difficulty}",
  "openingMemo": {
    "from": "Name, Title",
    "subject": "URGENT: Subject line",
    "date": "Day ${custom.dayNumber}, 08:30 AM",
    "body": "2-3 crisp paragraphs setting up the office crisis and connecting to prior campus knowledge."
  },
  "objectives": [
    { "id": "obj-1", "title": "Short imperative objective", "locationId": "office", "detail": "What to investigate here." }
  ],
  "folderPages": [
    {
      "id": "page-1",
      "tabLabel": "01 · Brief",
      "title": "Document Title",
      "category": "Incident Brief | Red Team Scope | AI-Math Note | Garden Field Note",
      "locationHint": "security_lab",
      "provenance": "Internal Memo · Ref #...",
      "summary": "1-sentence executive summary",
      "paragraphs": ["Rich paragraph 1...", "Rich paragraph 2..."],
      "calloutQuote": "Optional key quote",
      "bulletPoints": ["Specific fact 1", "Specific fact 2"],
      "formulaBlock": { "label": "Formula Name", "expression": "Expression", "note": "Application note" },
      "table": { "headers": ["Col 1", "Col 2"], "rows": [["Val A", "Val B"]] },
      "clueUnlocked": { "id": "clue-1", "title": "Short Clue Title", "detail": "Precise factual clue" }
    }
  ],
  "terminalEntries": [
    {
      "id": "term-1",
      "filename": "/var/log/audit.log",
      "locationId": "security_lab",
      "classification": "RED TEAM TELEMETRY",
      "timestamp": "02:14:09 UTC",
      "command": "tail -n 8 /var/log/audit.log",
      "outputLines": ["Line 1...", "Line 2..."],
      "analysisTip": "What pattern to look for",
      "clueUnlocked": { "id": "clue-term-1", "title": "Clue Title", "detail": "What this log proves" }
    }
  ],
  "gossipEntries": [
    {
      "id": "gossip-1",
      "locationId": "park",
      "speaker": "Prof. Aris Thorne",
      "role": "Mathematician & Campus Gardener",
      "avatarColor": "#15803d",
      "vibe": "Insider Tip",
      "openingLine": "Short hook line...",
      "dialogue": ["Line 1...", "Line 2..."],
      "isRedHerring": false,
      "unlocksSideQuestId": "sq-1",
      "clueUnlocked": { "id": "clue-gossip-1", "title": "Clue Title", "detail": "What this chat reveals" }
    }
  ],
  "sideQuests": [
    {
      "id": "sq-1",
      "title": "Side Quest Title",
      "locationId": "park",
      "giver": "Speaker Name",
      "giverRole": "Role",
      "briefing": "What they need help with.",
      "estimatedMinutes": 10,
      "xpBonus": 180,
      "reputationBonus": 20,
      "rewardBadge": "Badge Name",
      "encounterIds": ["enc-sq-1"]
    }
  ],
  "encounters": [
    {
      "id": "enc-1",
      "locationId": "security_lab",
      "questType": "main",
      "title": "Encounter Title",
      "scenario": "Detailed deductive scenario referencing exhibits, logs, or gossip.",
      "type": "inference",
      "difficulty": "Hard",
      "xpReward": 150,
      "reputationReward": 15,
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 1,
      "hint": "Helpful nudge pointing to the evidence.",
      "explanation": "Clear, rigorous explanation teaching the real concept.",
      "conceptTag": "Topic Tag",
      "clueUnlocked": { "id": "clue-enc-1", "title": "Verified Finding", "detail": "Summary" }
    }
  ]
}
`;
}
