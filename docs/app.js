let apiUrl = (localStorage.getItem("gs_api_url") || "http://localhost:8000").replace(/\/$/, "");
let geminiApiKey = localStorage.getItem("gs_gemini_key") || "";
let geminiModel = localStorage.getItem("gs_gemini_model") || "gemini-3.5-flash";
let backendOnline = false;
let authMode = "login";

/* Helper: Fisher-Yates Shuffle so correct answers are randomly distributed across A, B, C, D */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function finalizeQuestionOrder(qList) {
  return qList.map(q => ({
    ...q,
    options: shuffleArray(q.options)
  }));
}

/* 1. Core CS, DSA & System Design Tracks */
const CORE_CS_COURSES = [
  {
    id: "cs-dsa",
    skill: "Computer Science & DSA",
    title: "Data Structures & Algorithms (DSA)",
    duration: "4h 45m",
    provider: "Gyana Saarthi Core CS",
    category: "Computer Science & DSA",
    target: 90,
    keywords: ["dsa", "data structures", "algorithms", "arrays", "trees", "graphs", "dynamic programming", "sorting", "recursion", "hashing", "binary search", "leetcode"],
    banner: "banner-5",
    summary: "Arrays, Linked Lists, Stacks/Queues, Trees, Graphs, Dynamic Programming, Greedy & Complexity Analysis.",
    revisionNotes: [
      "Always state time and space complexity (Big-O) before coding; trade extra O(n) hash-map space to reduce O(n^2) nested loops to O(n).",
      "Use two-pointers or sliding windows for contiguous subarray problems, and BFS/Dijkstra for unweighted/weighted shortest-path graph problems.",
      "Break Dynamic Programming problems into state definition, recurrence relation, base cases, and memoization/tabulation order."
    ],
    fixedMcqs: [
      {
        question_text: "What is the time complexity of finding the shortest path in a weighted graph with non-negative edge weights using Dijkstra's algorithm with a binary min-heap?",
        options: ["O((V + E) log V)", "O(V^3)", "O(V + E)", "O(2^V)"],
        correct_answer: "O((V + E) log V)",
        explanation: "Each vertex extraction and edge relaxation takes O(log V) heap operations across V vertices and E edges."
      },
      {
        question_text: "Which data structure is used internally to perform Breadth-First Search (BFS) traversal on a graph?",
        options: ["FIFO Queue", "LIFO Stack", "Disjoint Set Union", "Max Heap"],
        correct_answer: "FIFO Queue",
        explanation: "BFS explores vertices level-by-level in First-In-First-Out order using a queue."
      },
      {
        question_text: "What is the worst-case time complexity of QuickSort when the pivot is consistently chosen as the smallest or largest element?",
        options: ["O(n^2)", "O(n log n)", "O(log n)", "O(n)"],
        correct_answer: "O(n^2)",
        explanation: "Unbalanced partitions of size n-1 and 0 degrade QuickSort recursion depth to O(n), resulting in O(n^2) comparisons."
      },
      {
        question_text: "Which technique detects a cycle in a singly linked list in O(n) time and O(1) auxiliary space?",
        options: ["Floyd's Tortoise and Hare (Slow & Fast Pointers)", "Depth-First Recursion Stack", "Sorting Node Addresses", "Binary Search on Next Pointers"],
        correct_answer: "Floyd's Tortoise and Hare (Slow & Fast Pointers)",
        explanation: "Moving a fast pointer by 2 steps and a slow pointer by 1 step guarantees they meet inside any cycle using O(1) memory."
      },
      {
        question_text: "Which algorithmic paradigm builds an optimal solution by solving overlapping subproblems once and storing their results?",
        options: ["Dynamic Programming", "Randomized Monte Carlo", "Brute-Force Backtracking", "Reservoir Sampling"],
        correct_answer: "Dynamic Programming",
        explanation: "Dynamic Programming exploits optimal substructure and overlapping subproblems via memoization or bottom-up tabulation."
      }
    ]
  },
  {
    id: "cs-sysdesign",
    skill: "Computer Science & DSA",
    title: "System Design, OS & DBMS Fundamentals",
    duration: "4h 00m",
    provider: "Gyana Saarthi Core CS",
    category: "Computer Science & DSA",
    target: 85,
    keywords: ["system design", "operating systems", "dbms", "concurrency", "deadlock", "sharding", "load balancer", "cap theorem", "caching"],
    banner: "banner-2",
    summary: "Scalability, Load Balancing, Caching, Sharding, CAP Theorem, Concurrency, Deadlocks & Indexing.",
    revisionNotes: [
      "According to the CAP Theorem, during a network partition (P), a distributed datastore must choose between Consistency (C) and Availability (A).",
      "Prevent deadlocks by enforcing a strict global lock acquisition ordering across threads or transactions.",
      "Use read replicas for read-heavy workloads and horizontal sharding by partition key when write throughput exceeds a single node."
    ],
    fixedMcqs: [
      {
        question_text: "According to the CAP theorem, which two guarantees can a distributed system simultaneously provide when a network partition occurs?",
        options: ["Consistency and Partition Tolerance (CP) OR Availability and Partition Tolerance (AP)", "Consistency and Availability without Partition Tolerance in WANs", "Zero Latency and Infinite Throughput", "ACID and BASE simultaneously on all nodes"],
        correct_answer: "Consistency and Partition Tolerance (CP) OR Availability and Partition Tolerance (AP)",
        explanation: "Because network partitions are unavoidable in distributed systems, architects must trade off strict consistency against availability during partitions."
      },
      {
        question_text: "Which OS condition is NOT one of the four Coffman conditions required for a deadlock to occur?",
        options: ["Preemption of Resources", "Mutual Exclusion", "Hold and Wait", "Circular Wait"],
        correct_answer: "Preemption of Resources",
        explanation: "Deadlocks require Non-Preemption alongside Mutual Exclusion, Hold and Wait, and Circular Wait."
      }
    ]
  }
];

/* 2. Official Statistics / MoSPI Modules */
const MOSPI_COURSES = [
  {
    id: "mospi-1",
    skill: "Official Statistics",
    title: "MoSPI & National Statistical System",
    duration: "1h 45m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    target: 90,
    keywords: ["mospi", "nso", "nsc", "cso", "nsso", "statistical", "policy", "igot"],
    banner: "banner-1",
    summary: "NSO structure, National Statistical Commission (NSC), Collection of Statistics Act 2008 & data governance.",
    revisionNotes: [
      "In May 2019, CSO and NSSO were merged into the National Statistical Office (NSO) under MoSPI.",
      "The Chief Statistician of India (CSI) heads MoSPI and serves as ex-officio Secretary to the National Statistical Commission (NSC).",
      "The Collection of Statistics Act, 2008 safeguards respondent data confidentiality across official surveys."
    ],
    fixedMcqs: [
      {
        question_text: "Which body was formed in May 2019 by merging CSO and NSSO under MoSPI?",
        options: ["National Statistical Office (NSO)", "NITI Aayog Data Wing", "Indian Statistical Institute", "Registrar General of India"],
        correct_answer: "National Statistical Office (NSO)",
        explanation: "In May 2019, the Government of India merged CSO and NSSO into the National Statistical Office (NSO)."
      },
      {
        question_text: "Who serves as the ex-officio Secretary of the National Statistical Commission (NSC)?",
        options: ["Chief Statistician of India (CSI)", "Cabinet Secretary", "RBI Governor", "Finance Secretary"],
        correct_answer: "Chief Statistician of India (CSI)",
        explanation: "The Chief Statistician of India heads MoSPI and acts as Secretary to the NSC."
      }
    ]
  },
  {
    id: "mospi-2",
    skill: "Official Statistics",
    title: "GDP & National Accounts Estimation",
    duration: "2h 15m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    target: 85,
    keywords: ["gdp", "gva", "macro", "national accounts", "mca-21", "base year"],
    banner: "banner-2",
    summary: "GVA at basic prices, GDP at market prices, SNA 2008 framework, and MCA-21 corporate database.",
    revisionNotes: [
      "GDP at Market Prices = GVA at Basic Prices + Product Taxes - Product Subsidies.",
      "India adopted GVA at Basic Prices in the 2011-12 base-year revision to align with UN SNA 2008.",
      "MCA-21 corporate filings replaced ASI for organized private corporate sector GVA estimation."
    ],
    fixedMcqs: [
      {
        question_text: "How is GDP at Market Prices derived from GVA at Basic Prices?",
        options: [
          "GVA at Basic Prices + Product Taxes - Product Subsidies",
          "GVA at Basic Prices - Indirect Taxes + Subsidies",
          "GVA at Factor Cost + Depreciation",
          "NDP + Net Factor Income from Abroad"
        ],
        correct_answer: "GVA at Basic Prices + Product Taxes - Product Subsidies",
        explanation: "GDP at market prices adds net taxes on products (product taxes minus product subsidies) to GVA at basic prices."
      }
    ]
  },
  {
    id: "mospi-3",
    skill: "Official Statistics",
    title: "CPI & Inflation Targeting",
    duration: "1h 30m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    target: 80,
    keywords: ["cpi", "wpi", "inflation", "price", "monetary", "rbi"],
    banner: "banner-3",
    summary: "CPI Rural/Urban/Combined compilation, Laspeyres index formula, and RBI inflation targeting.",
    revisionNotes: [
      "RBI's Monetary Policy Committee targets CPI (Combined) compiled by NSO at 4% (+/- 2% tolerance).",
      "NSO aggregates elementary price relatives using a Modified Laspeyres base-weighted index.",
      "CPI measures retail consumer prices including services, whereas WPI excludes services."
    ],
    fixedMcqs: [
      {
        question_text: "Which price index serves as RBI's nominal anchor for flexible inflation targeting?",
        options: ["CPI (Combined)", "WPI (All Commodities)", "CPI (Industrial Workers)", "GDP Deflator"],
        correct_answer: "CPI (Combined)",
        explanation: "RBI's Monetary Policy Committee targets CPI (Combined) compiled by NSO at 4% with a +/- 2% tolerance band."
      }
    ]
  },
  {
    id: "mospi-4",
    skill: "Official Statistics",
    title: "Periodic Labour Force Survey (PLFS)",
    duration: "2h 05m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    target: 80,
    keywords: ["plfs", "labour", "employment", "unemployment", "lfpr", "wpr", "cws"],
    banner: "banner-4",
    summary: "LFPR, WPR, Unemployment Rate, Usual Status (ps+ss), Current Weekly Status (CWS) & CAPI.",
    revisionNotes: [
      "Current Weekly Status (CWS) measures activity over the 7 days preceding the survey date.",
      "Worker Population Ratio (WPR) is the percentage of employed persons in the total population.",
      "PLFS uses Computer-Assisted Personal Interviewing (CAPI) for rotational panel urban and annual rural surveys."
    ],
    fixedMcqs: [
      {
        question_text: "What reference period defines Current Weekly Status (CWS) in PLFS?",
        options: ["Last 7 days preceding the date of survey", "365 days preceding the survey", "Last 30 days", "Calendar quarter"],
        correct_answer: "Last 7 days preceding the date of survey",
        explanation: "CWS determines activity status based on a 7-day reference window preceding the survey date."
      }
    ]
  },
  {
    id: "mospi-5",
    skill: "Official Statistics",
    title: "Census, SRS & Civil Registration",
    duration: "1h 20m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    target: 75,
    keywords: ["census", "srs", "crs", "vital", "demographic", "population"],
    banner: "banner-5",
    summary: "Sample Registration System (SRS), Civil Registration System (CRS), IMR, MMR, and TFR.",
    revisionNotes: [
      "Sample Registration System (SRS) provides annual state and national estimates of Birth Rate, Death Rate, and IMR.",
      "Civil Registration System (CRS) mandates continuous legal registration of births and deaths under the RBD Act, 1969.",
      "Infant Mortality Rate (IMR) measures infant deaths under age 1 per 1,000 live births."
    ],
    fixedMcqs: [
      {
        question_text: "Which system provides annual state and national estimates of Birth Rate, Death Rate, and IMR?",
        options: ["Sample Registration System (SRS)", "Annual Survey of Industries", "Economic Census", "Index of Industrial Production"],
        correct_answer: "Sample Registration System (SRS)",
        explanation: "SRS is a continuous dual-record demographic sample survey providing annual vital rates."
      }
    ]
  }
];

/* 3. All 29 Industry & Tech Roles with Curated Fixed Questions + Quick Revision Notes */
const ROLE_DEFINITIONS = [
  // Software & Web Development
  {
    id: "role-frontend", category: "Software & Web Development", title: "Frontend Developer", duration: "3h 10m", target: 85, banner: "banner-1",
    topics: ["HTML5/CSS3 Grid & Flexbox", "Modern JavaScript (ES6+) & TypeScript", "React / Next.js State & Rendering", "Web Accessibility (WCAG) & Core Web Vitals"],
    fixedMcqs: [
      { question_text: "Which browser mechanism batches DOM updates efficiently in modern component frameworks?", options: ["Virtual DOM / Fiber Reconciliation", "Synchronous XHR Polling", "CSS Float Clearing", "LocalStorage Serialization"], correct_answer: "Virtual DOM / Fiber Reconciliation", explanation: "Reconciliation diffs component trees and batches minimal mutations to the real DOM." },
      { question_text: "Which Core Web Vital measures visual layout stability during page load?", options: ["Cumulative Layout Shift (CLS)", "Time to First Byte (TTFB)", "First Contentful Paint (FCP)", "DOMContentLoaded"], correct_answer: "Cumulative Layout Shift (CLS)", explanation: "CLS quantifies unexpected layout shifts of visible page elements." }
    ]
  },
  {
    id: "role-backend", category: "Software & Web Development", title: "Backend Developer", duration: "3h 40m", target: 85, banner: "banner-2",
    topics: ["RESTful & GraphQL API Design", "SQL/NoSQL Indexing & Transactions (ACID)", "Authentication (JWT, OAuth2, RBAC)", "Caching (Redis) & Async Task Queues"],
    fixedMcqs: [
      { question_text: "Which HTTP status code properly indicates that a new resource was created via POST?", options: ["201 Created", "204 No Content", "304 Not Modified", "409 Conflict"], correct_answer: "201 Created", explanation: "201 Created confirms successful resource creation and typically includes a Location header." },
      { question_text: "Which ACID property guarantees that committed transactions survive power loss or system crashes?", options: ["Durability", "Atomicity", "Consistency", "Isolation"], correct_answer: "Durability", explanation: "Durability ensures committed data is persisted to non-volatile storage." }
    ]
  },
  {
    id: "role-fullstack", category: "Software & Web Development", title: "Full-Stack Developer", duration: "4h 15m", target: 85, banner: "banner-3",
    topics: ["End-to-End API & UI Architecture", "Database Schema Design & Migrations", "CORS, CSRF & Session Security", "Containerized Deployment & CI/CD"],
    fixedMcqs: [
      { question_text: "Why is CORS enforced by web browsers when a frontend calls an API on a different origin?", options: ["To prevent unauthorized cross-origin script access to sensitive responses", "To compress JSON payloads automatically", "To encrypt SQL queries in transit", "To cache static images"], correct_answer: "To prevent unauthorized cross-origin script access to sensitive responses", explanation: "Same-Origin Policy and CORS restrict cross-origin reads unless explicitly permitted by server headers." },
      { question_text: "Which attribute on a session cookie mitigates Cross-Site Request Forgery (CSRF) attacks?", options: ["SameSite=Strict or Lax", "Max-Age=0", "Domain=*", "Content-Encoding=gzip"], correct_answer: "SameSite=Strict or Lax", explanation: "SameSite restricts browsers from attaching cookies on cross-site state-changing requests." }
    ]
  },
  {
    id: "role-mobile", category: "Software & Web Development", title: "Mobile App Developer (iOS / Android)", duration: "3h 20m", target: 80, banner: "banner-4",
    topics: ["Swift/SwiftUI & Kotlin/Jetpack Compose", "Cross-Platform Flutter / React Native", "Offline-First Local Storage & Sync", "App Lifecycle, Push Notifications & Store Release"],
    fixedMcqs: [
      { question_text: "Which pattern prevents UI jank during network or database operations on mobile devices?", options: ["Executing I/O on background worker threads / coroutines", "Blocking the main UI thread until completion", "Rendering frames inside SQLite triggers", "Disabling hardware acceleration"], correct_answer: "Executing I/O on background worker threads / coroutines", explanation: "Keeping I/O off the main thread maintains smooth 60/120fps UI rendering." },
      { question_text: "Where should sensitive authentication tokens be stored on iOS and Android devices?", options: ["iOS Keychain / Android Keystore", "Plaintext SharedPreferences / UserDefaults", "Public external SD card", "Hardcoded in app strings.xml"], correct_answer: "iOS Keychain / Android Keystore", explanation: "Hardware-backed Keychain and Keystore encrypt secrets securely at the OS level." }
    ]
  },
  {
    id: "role-sde", category: "Software & Web Development", title: "Software Engineer (SDE)", duration: "4h 30m", target: 90, banner: "banner-5",
    topics: ["Data Structures & Algorithms (Trees, Graphs, DP)", "Time & Space Complexity Analysis", "Object-Oriented Design & SOLID Principles", "Low-Level & High-Level System Design"],
    fixedMcqs: [
      { question_text: "What is the worst-case time complexity of searching for a key in a balanced Binary Search Tree (AVL/Red-Black)?", options: ["O(log n)", "O(n^2)", "O(1)", "O(n log n)"], correct_answer: "O(log n)", explanation: "Self-balancing BSTs keep tree height logarithmic relative to node count n." },
      { question_text: "Which SOLID principle states that subtypes must be substitutable for their base types without altering correctness?", options: ["Liskov Substitution Principle", "Single Responsibility Principle", "Interface Segregation Principle", "Dependency Inversion Principle"], correct_answer: "Liskov Substitution Principle", explanation: "Liskov Substitution ensures derived classes honor the behavioral contracts of parent abstractions." }
    ]
  },
  {
    id: "role-gamedev", category: "Software & Web Development", title: "Game Developer", duration: "3h 50m", target: 80, banner: "banner-1",
    topics: ["Game Loop, Delta Time & Physics Engines", "Unity (C#) & Unreal Engine (C++)", "3D Linear Algebra, Shaders & Rendering Pipeline", "Frame-Rate Optimization & Object Pooling"],
    fixedMcqs: [
      { question_text: "Why is frame delta-time multiplied into movement calculations inside a game loop?", options: ["To make gameplay speed independent of hardware frame rate", "To increase texture resolution", "To reduce audio latency", "To compress save files"], correct_answer: "To make gameplay speed independent of hardware frame rate", explanation: "Multiplying velocity by deltaTime ensures consistent movement across 30fps and 144fps displays." }
    ]
  },
  {
    id: "role-embedded", category: "Software & Web Development", title: "Embedded Systems Engineer", duration: "3h 45m", target: 85, banner: "banner-2",
    topics: ["Embedded C/C++ & Memory-Mapped Registers", "Microcontrollers (ARM Cortex, ESP32, STM32)", "Communication Protocols (I2C, SPI, UART, CAN)", "Real-Time Operating Systems (FreeRTOS) & Interrupts"],
    fixedMcqs: [
      { question_text: "Which C keyword tells the compiler not to optimize away reads from a hardware status register?", options: ["volatile", "static", "register", "inline"], correct_answer: "volatile", explanation: "volatile prevents the compiler from caching a variable whose value can change asynchronously via hardware or ISRs." }
    ]
  },
  {
    id: "role-blockchain", category: "Software & Web Development", title: "Blockchain Developer", duration: "3h 15m", target: 80, banner: "banner-3",
    topics: ["Cryptographic Hashing & Merkle Trees", "Smart Contracts in Solidity & EVM", "Consensus Mechanisms (PoS, PoW, BFT)", "Smart Contract Auditing & Reentrancy Prevention"],
    fixedMcqs: [
      { question_text: "Which pattern mitigates reentrancy vulnerabilities in Solidity smart contracts?", options: ["Checks-Effects-Interactions pattern", "Unbounded loop iteration", "Storing private keys on-chain", "Using tx.origin for authorization"], correct_answer: "Checks-Effects-Interactions pattern", explanation: "Updating contract state (Effects) before making external calls (Interactions) prevents recursive draining." }
    ]
  },

  // AI & Data
  {
    id: "role-aiml", category: "AI & Data", title: "AI / Machine Learning Engineer", duration: "4h 10m", target: 85, banner: "banner-4",
    topics: ["Supervised & Unsupervised Learning Algorithms", "Feature Engineering, Regularization & Cross-Validation", "Deep Learning Architectures (PyTorch / TensorFlow)", "MLOps, Model Serving & Drift Monitoring"],
    fixedMcqs: [
      { question_text: "Which technique prevents overfitting by randomly zeroing neuron activations during neural network training?", options: ["Dropout", "Data Leakage", "Gradient Explosion", "Label Encoding"], correct_answer: "Dropout", explanation: "Dropout forces redundant representations and acts as an ensemble regularizer." },
      { question_text: "Why must feature scalers (such as StandardScaler) be fit ONLY on the training split before transforming validation/test data?", options: ["To prevent data leakage from test distribution statistics into training", "To double the number of training rows", "To convert categorical strings to embeddings", "To reduce GPU memory fragmentation"], correct_answer: "To prevent data leakage from test distribution statistics into training", explanation: "Fitting scalers on the full dataset leaks test mean/variance into model evaluation." }
    ]
  },
  {
    id: "role-genai", category: "AI & Data", title: "Generative AI / LLM Engineer", duration: "3h 55m", target: 90, banner: "banner-5",
    topics: ["Transformer Attention & Tokenization", "Retrieval-Augmented Generation (RAG) & Vector DBs", "Prompt Engineering & Structured JSON Outputs", "Fine-Tuning (LoRA / QLoRA) & LLM Evaluation"],
    fixedMcqs: [
      { question_text: "What is the primary purpose of Retrieval-Augmented Generation (RAG) in enterprise LLM apps?", options: ["Grounding model responses in external, up-to-date private documents", "Reducing GPU VRAM clock speed", "Replacing tokenizers with ASCII tables", "Eliminating the need for embeddings"], correct_answer: "Grounding model responses in external, up-to-date private documents", explanation: "RAG retrieves relevant domain passages at query time to reduce hallucinations." },
      { question_text: "How does LoRA (Low-Rank Adaptation) reduce memory requirements when fine-tuning large language models?", options: ["It freezes base weights and trains small low-rank decomposition matrices", "It deletes self-attention heads", "It converts all weights to 1-bit strings", "It removes positional encodings"], correct_answer: "It freezes base weights and trains small low-rank decomposition matrices", explanation: "LoRA injects trainable rank-decomposition matrices into transformer layers." }
    ]
  },
  {
    id: "role-datasci", category: "AI & Data", title: "Data Scientist", duration: "3h 50m", target: 85, banner: "banner-1",
    topics: ["Hypothesis Testing, A/B Testing & Bayesian Inference", "Regression, Classification & Time-Series Forecasting", "Statistical Sampling & Experimental Design", "Business Storytelling & Predictive Modeling"],
    fixedMcqs: [
      { question_text: "In A/B testing, what does a p-value below the significance threshold (alpha = 0.05) indicate?", options: ["The observed difference is unlikely under the null hypothesis", "The null hypothesis is 100% proven true", "The sample size was zero", "There is zero Type I error risk"], correct_answer: "The observed difference is unlikely under the null hypothesis", explanation: "A p-value < 0.05 rejects the null hypothesis at the 5% significance level." }
    ]
  },
  {
    id: "role-dataeng", category: "AI & Data", title: "Data Engineer", duration: "3h 45m", target: 85, banner: "banner-2",
    topics: ["ETL / ELT Pipelines & Workflow Orchestration (Airflow)", "Data Warehousing & Lakehouse (Snowflake, BigQuery, Spark)", "Streaming Ingestion (Kafka) & Partitioning", "Data Quality Contracts & Schema Evolution"],
    fixedMcqs: [
      { question_text: "Why are columnar formats like Apache Parquet preferred over CSV for analytical data warehouses?", options: ["Columnar compression and predicate pushdown skip irrelevant columns", "Parquet stores data exclusively in plain XML", "CSV supports nested schema evolution natively", "Parquet requires no disk storage"], correct_answer: "Columnar compression and predicate pushdown skip irrelevant columns", explanation: "Columnar storage reads only queried columns and achieves high compression ratios." }
    ]
  },
  {
    id: "role-dataanalyst", category: "AI & Data", title: "Data Analyst", duration: "2h 50m", target: 80, banner: "banner-3",
    topics: ["Advanced SQL (Window Functions, CTEs, Joins)", "Exploratory Data Analysis in Python / Excel", "KPI Definition, Cohort & Funnel Analysis", "Clear Data Visualization & Executive Reporting"],
    fixedMcqs: [
      { question_text: "Which SQL window function assigns a unique sequential integer to rows within a partition without gaps?", options: ["ROW_NUMBER()", "RANK()", "COALESCE()", "GROUP_CONCAT()"], correct_answer: "ROW_NUMBER()", explanation: "ROW_NUMBER() assigns consecutive integers (1, 2, 3...) to rows ordered within each partition." }
    ]
  },
  {
    id: "role-bi", category: "AI & Data", title: "Business Intelligence (BI) Developer", duration: "2h 45m", target: 80, banner: "banner-4",
    topics: ["Star & Snowflake Dimensional Modeling (Fact/Dimension)", "Power BI (DAX) & Tableau Calculated Fields", "Incremental Refresh & Row-Level Security (RLS)", "Executive Dashboard UX & Metric Governance"],
    fixedMcqs: [
      { question_text: "In dimensional data modeling, what does a Fact Table primarily store?", options: ["Quantitative business measurements/metrics and foreign keys to dimensions", "Static employee home addresses only", "CSS styling rules for charts", "Raw unparsed PDF logs"], correct_answer: "Quantitative business measurements/metrics and foreign keys to dimensions", explanation: "Fact tables record numeric events/measures linked to descriptive dimension tables." }
    ]
  },
  {
    id: "role-cvnlp", category: "AI & Data", title: "Computer Vision / NLP Engineer", duration: "4h 05m", target: 85, banner: "banner-5",
    topics: ["CNNs, Vision Transformers (ViT) & Object Detection (YOLO)", "Image Segmentation & Edge Inference Optimization", "Embeddings, Named Entity Recognition & Semantic Search", "Multimodal Models & Evaluation Metrics (mAP, BLEU, F1)"],
    fixedMcqs: [
      { question_text: "Which metric is standard for evaluating bounding-box accuracy in object detection models?", options: ["Mean Average Precision (mAP) with IoU thresholds", "Durbin-Watson statistic", "Perplexity per token", "Silhouette score"], correct_answer: "Mean Average Precision (mAP) with IoU thresholds", explanation: "mAP averages precision-recall curves across classes at specific Intersection-over-Union (IoU) thresholds." }
    ]
  },

  // Cloud, Infrastructure & Security
  {
    id: "role-devops", category: "Cloud, Infrastructure & Security", title: "DevOps Engineer", duration: "3h 35m", target: 85, banner: "banner-1",
    topics: ["CI/CD Pipelines (GitHub Actions, Jenkins, GitLab CI)", "Docker Containers & Kubernetes Orchestration", "Infrastructure as Code (Terraform / Ansible)", "GitOps Workflows & Automated Rollbacks"],
    fixedMcqs: [
      { question_text: "What is the key benefit of Infrastructure as Code (IaC) using tools like Terraform?", options: ["Version-controlled, repeatable, and declarative environment provisioning", "Manual point-and-click server setup", "Eliminating network firewalls", "Running databases inside browser localStorage"], correct_answer: "Version-controlled, repeatable, and declarative environment provisioning", explanation: "IaC eliminates configuration drift by defining infrastructure declaratively in version control." }
    ]
  },
  {
    id: "role-sre", category: "Cloud, Infrastructure & Security", title: "Site Reliability Engineer (SRE)", duration: "3h 50m", target: 85, banner: "banner-2",
    topics: ["SLIs, SLOs, SLAs & Error Budgets", "Observability (Prometheus, Grafana, OpenTelemetry)", "Incident Response, Blameless Postmortems & Chaos Engineering", "Auto-Scaling, Load Balancing & Toil Automation"],
    fixedMcqs: [
      { question_text: "In SRE practice, what happens when a service exhausts its monthly Error Budget?", options: ["Feature releases are paused to prioritize reliability and stability work", "All monitoring alerts are deleted", "Production backups are disabled", "SLAs are ignored permanently"], correct_answer: "Feature releases are paused to prioritize reliability and stability work", explanation: "Error budgets balance release velocity against reliability targets." }
    ]
  },
  {
    id: "role-cloud", category: "Cloud, Infrastructure & Security", title: "Cloud Architect / Cloud Engineer", duration: "4h 00m", target: 85, banner: "banner-3",
    topics: ["AWS / Azure / GCP Core Compute, Storage & Networking", "High Availability, Multi-AZ & Disaster Recovery", "IAM Least-Privilege Security & VPC Isolation", "FinOps Cost Optimization & Serverless Architectures"],
    fixedMcqs: [
      { question_text: "Which cloud architecture principle ensures an application survives an entire data center outage?", options: ["Multi-Availability Zone (Multi-AZ) active-active deployment", "Single-instance local disk storage", "Hardcoding public IP addresses", "Disabling health checks"], correct_answer: "Multi-Availability Zone (Multi-AZ) active-active deployment", explanation: "Distributing workloads across isolated Availability Zones provides fault tolerance." }
    ]
  },
  {
    id: "role-cyber", category: "Cloud, Infrastructure & Security", title: "Cybersecurity Analyst", duration: "3h 30m", target: 85, banner: "banner-4",
    topics: ["SIEM Log Monitoring, Threat Hunting & Incident Triage", "MITRE ATT&CK Framework & Vulnerability Management", "Zero-Trust Architecture & Endpoint Detection (EDR)", "Compliance Standards (ISO 27001, NIST CSF)"],
    fixedMcqs: [
      { question_text: "What is the primary role of a SIEM platform in a Security Operations Center (SOC)?", options: ["Aggregating and correlating security logs in real time to detect threats", "Compiling C++ source code", "Designing marketing banners", "Managing payroll databases"], correct_answer: "Aggregating and correlating security logs in real time to detect threats", explanation: "SIEM centralizes telemetry across endpoints, firewalls, and cloud apps for threat detection." }
    ]
  },
  {
    id: "role-pentest", category: "Cloud, Infrastructure & Security", title: "Penetration Tester (Ethical Hacker)", duration: "3h 45m", target: 85, banner: "banner-5",
    topics: ["OWASP Top 10 (SQLi, XSS, SSRF, IDOR)", "Reconnaissance, Enumeration & Privilege Escalation", "Web, API & Network Exploitation Methodologies", "Remediation Reporting & CVSS Risk Scoring"],
    fixedMcqs: [
      { question_text: "Which vulnerability occurs when an API exposes another user's record simply by changing an ID parameter without ownership checks?", options: ["Broken Object Level Authorization (IDOR)", "Buffer Overflow in BIOS", "DNS Cache Poisoning", "ARP Spoofing"], correct_answer: "Broken Object Level Authorization (IDOR)", explanation: "IDOR / BOLA allows unauthorized access when object-level authorization is missing." }
    ]
  },
  {
    id: "role-network", category: "Cloud, Infrastructure & Security", title: "Network Engineer", duration: "3h 25m", target: 80, banner: "banner-1",
    topics: ["OSI & TCP/IP Layers, Subnetting (CIDR) & VLANs", "Routing Protocols (BGP, OSPF) & Switching", "Firewalls, VPNs, Load Balancers & DNS", "Packet Analysis (Wireshark) & Latency Troubleshooting"],
    fixedMcqs: [
      { question_text: "Which routing protocol is used to exchange routing reachability information between autonomous systems on the Internet?", options: ["BGP (Border Gateway Protocol)", "ARP", "DHCP", "ICMP"], correct_answer: "BGP (Border Gateway Protocol)", explanation: "BGP is the inter-domain path-vector routing protocol powering the global Internet." }
    ]
  },
  {
    id: "role-sysadmin", category: "Cloud, Infrastructure & Security", title: "Systems Administrator", duration: "3h 05m", target: 80, banner: "banner-2",
    topics: ["Linux & Windows Server Administration", "Active Directory, SSH, Permissions & Group Policy", "Shell Scripting (Bash / PowerShell) Automation", "Patch Management, Backups & Storage Volumes"],
    fixedMcqs: [
      { question_text: "Which Linux command displays real-time CPU, memory, and running process resource usage?", options: ["top / htop", "chmod", "mkdir", "tar"], correct_answer: "top / htop", explanation: "top and htop provide live system process and resource monitoring." }
    ]
  },
  {
    id: "role-dba", category: "Cloud, Infrastructure & Security", title: "Database Administrator (DBA)", duration: "3h 30m", target: 85, banner: "banner-3",
    topics: ["Query Execution Plans & Composite B-Tree Indexing", "ACID Isolation Levels, Locking & Deadlock Resolution", "Replication, Partitioning & Point-in-Time Recovery", "PostgreSQL / MySQL / Oracle Performance Tuning"],
    fixedMcqs: [
      { question_text: "Which command inspects how a relational database planner executes a SQL query and whether indexes are used?", options: ["EXPLAIN ANALYZE", "TRUNCATE TABLE", "GRANT ALL", "VACUUM FULL"], correct_answer: "EXPLAIN ANALYZE", explanation: "EXPLAIN ANALYZE outputs the actual execution plan, row estimates, and timing." }
    ]
  },

  // Testing, Product & Design
  {
    id: "role-qa", category: "Testing, Product & Design", title: "QA / Test Automation Engineer", duration: "3h 00m", target: 80, banner: "banner-4",
    topics: ["Test Pyramid (Unit, Integration, E2E Testing)", "Playwright / Selenium / Cypress Automation", "API Contract Testing & Load Testing (k6 / JMeter)", "CI Test Reporting & Flaky Test Elimination"],
    fixedMcqs: [
      { question_text: "According to the Test Pyramid, which layer should have the largest volume of fast, isolated tests?", options: ["Unit Tests", "Manual Exploratory Tests", "Full Production Load Tests", "UI Screenshot Diffs"], correct_answer: "Unit Tests", explanation: "Unit tests run in milliseconds and isolate logic defects early." }
    ]
  },
  {
    id: "role-uiux", category: "Testing, Product & Design", title: "UI/UX Designer", duration: "2h 55m", target: 80, banner: "banner-5",
    topics: ["User Research, Personas & Information Architecture", "Wireframing, Interactive Prototyping & Figma Systems", "Visual Hierarchy, Typography & Color Contrast", "Usability Testing & WCAG Accessibility Compliance"],
    fixedMcqs: [
      { question_text: "What is the minimum WCAG AA contrast ratio required for normal body text against its background?", options: ["4.5 : 1", "1.2 : 1", "10 : 1", "2.0 : 1"], correct_answer: "4.5 : 1", explanation: "WCAG 2.1 Level AA specifies a 4.5:1 contrast ratio for regular text readability." }
    ]
  },
  {
    id: "role-pm", category: "Testing, Product & Design", title: "Product Manager (Technical)", duration: "3h 15m", target: 85, banner: "banner-1",
    topics: ["Product Discovery, PRDs & User Story Mapping", "Prioritization Frameworks (RICE, MoSCoW, Kano)", "North Star Metrics, Funnels & Experimentation", "API Trade-offs, Roadmap Alignment & Stakeholder Sync"],
    fixedMcqs: [
      { question_text: "What are the four components of the RICE product prioritization scoring framework?", options: ["Reach, Impact, Confidence, Effort", "Revenue, Infrastructure, Cost, Engineering", "Risk, Iteration, Compliance, Execution", "Retention, Onboarding, Conversion, Engagement"], correct_answer: "Reach, Impact, Confidence, Effort", explanation: "RICE Score = (Reach x Impact x Confidence) / Effort." }
    ]
  },
  {
    id: "role-scrum", category: "Testing, Product & Design", title: "Scrum Master / Agile Coach", duration: "2h 40m", target: 80, banner: "banner-2",
    topics: ["Scrum Ceremonies (Sprint Planning, Daily, Review, Retro)", "Empirical Process Control, Velocity & Burndown Charts", "Kanban Flow Metrics (Cycle Time & WIP Limits)", "Impediment Removal & Cross-Functional Coaching"],
    fixedMcqs: [
      { question_text: "What is the primary purpose of a Sprint Retrospective in Scrum?", options: ["Inspect team processes and commit to actionable improvements for the next Sprint", "Demonstrate completed product features to external clients", "Assign blame for missed story points", "Rewrite the company annual budget"], correct_answer: "Inspect team processes and commit to actionable improvements for the next Sprint", explanation: "The Sprint Retrospective focuses on continuous team and process improvement." }
    ]
  },
  {
    id: "role-solarch", category: "Testing, Product & Design", title: "Solutions Architect", duration: "3h 55m", target: 85, banner: "banner-3",
    topics: ["Enterprise System Integration & Event-Driven Patterns", "Non-Functional Requirements (Latency, Throughput, Compliance)", "Cloud Migration & Hybrid Architecture Blueprints", "Total Cost of Ownership (TCO) & Technical Governance"],
    fixedMcqs: [
      { question_text: "Which architectural pattern decouples microservices asynchronously so traffic spikes do not overwhelm downstream consumers?", options: ["Event-Driven Message Queue / Pub-Sub Broker", "Synchronous Nested RPC Chains", "Shared Mutable Global Variables", "Single-Threaded File Locking"], correct_answer: "Event-Driven Message Queue / Pub-Sub Broker", explanation: "Message brokers buffer events and enable independent consumer scaling." }
    ]
  },
  {
    id: "role-itsupport", category: "Testing, Product & Design", title: "Technical Support / IT Support Specialist", duration: "2h 30m", target: 80, banner: "banner-4",
    topics: ["Structured Troubleshooting & Root Cause Isolation", "OS, DNS, DHCP, VPN & Endpoint Diagnostics", "ITIL Incident, Problem & SLA Ticket Management", "Knowledge Base Documentation & User Communication"],
    fixedMcqs: [
      { question_text: "A user can ping 8.8.8.8 successfully but cannot open websites by domain name. What is the most likely issue?", options: ["DNS resolution failure", "Physical Ethernet cable disconnection", "GPU driver crash", "Monitor refresh rate mismatch"], correct_answer: "DNS resolution failure", explanation: "IP connectivity works, meaning name-to-IP resolution via DNS is failing." }
    ]
  }
];

/* Unified Catalog: Core CS/DSA + 29 Roles + 5 MoSPI Modules (36 Total) */
const IGOT_BASE_MODULES = [
  {
    id: "igot-noting-drafting",
    skill: "Office procedure",
    title: "Noting and Drafting",
    duration: "2h 06m",
    provider: "ISTM · iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 90,
    initialMastery: 33,
    keywords: ["noting", "drafting", "istm", "file", "office procedure", "decision note"],
    banner: "banner-1",
    summary: "Decision notes, issue framing, evidence, options, clear drafts, and file references.",
    revisionNotes: [
      "A decision note identifies the issue, evidence, available options, and a specific recommendation.",
      "A clear draft names the action, document, and deadline.",
      "Use a precise reference so reviewers can locate the original order."
    ],
    fixedMcqs: [
      {
        question_text: "What should a decision note in official noting and drafting clearly present before a recommendation?",
        options: ["Issue, evidence, and available options", "Only final approval signatures", "Unverified informal chat logs", "Budget forecasts without citations"],
        correct_answer: "Issue, evidence, and available options",
        explanation: "A structured note frames the issue, supporting evidence, and trade-offs so the approving authority can decide cleanly."
      },
      {
        question_text: "Which elements make an official draft actionable?",
        options: ["Action, document, and deadline", "Greeting, logo, and font size", "Appendixes only", "CC list alone"],
        correct_answer: "Action, document, and deadline",
        explanation: "Clear drafts specify what must be done, which artifact is produced, and when it is due."
      },
      {
        question_text: "Why is a precise reference required in noting and drafting?",
        options: ["So reviewers can locate the original order or precedent", "To hide earlier amendments", "To shorten file numbers randomly", "To bypass record retention"],
        correct_answer: "So reviewers can locate the original order or precedent",
        explanation: "Traceable file and order references preserve institutional auditability."
      }
    ]
  },
  {
    id: "igot-responsible-data",
    skill: "Data governance",
    title: "Responsible Data Management",
    duration: "1h 50m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 85,
    initialMastery: 47,
    keywords: ["data management", "privacy", "anonymization", "metadata", "governance"],
    banner: "banner-2",
    summary: "Data stewardship, PII minimization, validation rules, lineage, and ethical release.",
    revisionNotes: [
      "Enforce purpose limitation and de-identification before sharing datasets across departments.",
      "Validate schema, completeness, and outliers at ingestion rather than patching reports manually."
    ],
    fixedMcqs: [
      {
        question_text: "What is the primary goal of de-identification in responsible public data management?",
        options: ["Preventing re-identification of individuals while preserving analytical utility", "Deleting all numeric columns", "Publishing raw citizen IDs", "Disabling audit logs"],
        correct_answer: "Preventing re-identification of individuals while preserving analytical utility",
        explanation: "De-identification balances privacy protection with usable statistical aggregates."
      }
    ]
  },
  {
    id: "igot-basics-comm",
    skill: "Public communication",
    title: "Basics of Communication",
    duration: "1h 30m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 80,
    initialMastery: 50,
    keywords: ["communication", "briefing", "clarity", "stakeholder"],
    banner: "banner-3",
    summary: "Audience-tailored briefings, plain-language summaries, and structured feedback loops.",
    revisionNotes: [
      "Lead with the bottom-line takeaway for decision-makers, then supply supporting tables.",
      "Confirm next owners and timelines at the end of every inter-departmental briefing."
    ],
    fixedMcqs: [
      {
        question_text: "Which structure works best for an executive policy brief?",
        options: ["Bottom-line takeaway first, followed by key evidence and next steps", "Raw methodology dump with no conclusion", "Jargon-heavy footnotes only", "Unordered bullet fragments"],
        correct_answer: "Bottom-line takeaway first, followed by key evidence and next steps",
        explanation: "Pyramid/BLUF structure helps busy stakeholders grasp decisions and risks immediately."
      }
    ]
  },
  {
    id: "igot-genai-everyone",
    skill: "AI literacy",
    title: "Gen AI for Everyone",
    duration: "1h 40m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 80,
    initialMastery: 73,
    keywords: ["gen ai", "llm", "rag", "hallucination", "prompting"],
    banner: "banner-5",
    summary: "Safe prompting, retrieval grounding, human-in-the-loop verification, and bias awareness.",
    revisionNotes: [
      "Always verify AI-drafted figures, citations, and legal clauses against authoritative circulars.",
      "Use retrieval grounding (RAG) to constrain answers to approved reference documents."
    ],
    fixedMcqs: [
      {
        question_text: "What is the safest workflow when using Generative AI to summarize government circulars?",
        options: ["Ground on source chunks and require human verification of citations and figures", "Publish raw model output without checking dates", "Rely on parametric memory for statutory clauses", "Omit source references to save space"],
        correct_answer: "Ground on source chunks and require human verification of citations and figures",
        explanation: "Human-in-the-loop verification prevents hallucinated citations or outdated rules."
      }
    ]
  },
  {
    id: "igot-jan-bhagidari",
    skill: "Citizen engagement",
    title: "Jan Bhagidari Program",
    duration: "1h 15m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 75,
    initialMastery: 72,
    keywords: ["jan bhagidari", "participation", "outreach", "public consultation"],
    banner: "banner-4",
    summary: "Inclusive outreach, feedback synthesis, and transparent reporting for public programs.",
    revisionNotes: [
      "Document how citizen feedback shaped implementation choices to build public trust.",
      "Use accessible local-language summaries alongside technical indicators."
    ],
    fixedMcqs: [
      {
        question_text: "How do you close the loop in a Jan Bhagidari consultation exercise?",
        options: ["Publish a summary of feedback received and actions taken", "Archive responses without review", "Limit notices to internal portals", "Replace consultations with one-way ads"],
        correct_answer: "Publish a summary of feedback received and actions taken",
        explanation: "Closing the loop demonstrates responsiveness and accountability."
      }
    ]
  },
  {
    id: "igot-digital-literacy",
    skill: "Digital readiness",
    title: "Digital Literacy",
    duration: "1h 00m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 75,
    initialMastery: 75,
    keywords: ["digital literacy", "security", "mfa", "phishing", "egovernance"],
    banner: "banner-2",
    summary: "Account hygiene, MFA, phishing defense, file versioning, and secure collaboration.",
    revisionNotes: [
      "Use MFA and official domains; report suspicious links or credential prompts immediately.",
      "Maintain clear version naming for collaborative spreadsheets and policy drafts."
    ],
    fixedMcqs: [
      {
        question_text: "Which practice best protects official accounts against credential phishing?",
        options: ["Phishing-resistant MFA and verifying sender/URL domains", "Reusing personal passwords", "Disabling browser warnings", "Forwarding OTPs to helpdesks"],
        correct_answer: "Phishing-resistant MFA and verifying sender/URL domains",
        explanation: "Domain verification and MFA block most credential-harvesting attempts."
      }
    ]
  }
];

const ALL_COURSES = [
  ...IGOT_BASE_MODULES,
  ...CORE_CS_COURSES,
  ...ROLE_DEFINITIONS.map(r => ({
    id: r.id,
    skill: r.category,
    title: r.title,
    duration: r.duration,
    provider: "Gyana Saarthi Role Track",
    category: r.category,
    target: r.target,
    keywords: [r.title.toLowerCase(), r.category.toLowerCase(), ...r.topics.map(t => t.toLowerCase())],
    banner: r.banner,
    summary: `Core Competencies: ${r.topics.join(" • ")}.`,
    revisionNotes: [
      `Master core fundamentals across ${r.topics[0]} and ${r.topics[1]}.`,
      `Apply production best practices in ${r.topics[2]} with clear architectural trade-offs.`,
      `Verify readiness in ${r.topics[3]} using measurable benchmarks and diagnostic quizzes.`
    ],
    topics: r.topics,
    fixedMcqs: r.fixedMcqs
  })),
  ...MOSPI_COURSES
];

/* Populate Profession Dropdowns on Auth Screen & Profile Settings */
function populateProfessionDropdowns() {
  const selectors = ["auth-role", "set-role"];
  const categories = ["Computer Science & DSA", "Software & Web Development", "AI & Data", "Cloud, Infrastructure & Security", "Testing, Product & Design", "Official Statistics"];

  selectors.forEach(selId => {
    const sel = document.getElementById(selId);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = "";
    categories.forEach(cat => {
      const grp = document.createElement("optgroup");
      grp.label = cat;
      ALL_COURSES.filter(c => c.category === cat).forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.title;
        opt.textContent = c.title;
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    });
    if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
  });
}

/* Course Detail & Quick Revision Drawer Modal */

function closeCourseDrawer(e) {
  if (!e || e.target.id === "course-drawer" || e.target.classList.contains("drawer-close")) {
    document.getElementById("course-drawer").classList.remove("open");
  }
}

/* Generate Fresh Questions via Gemini 3.5 */
async function generateQuestionsViaGemini35(topicTitle, contextText, count) {
  const prompt = `Generate exactly ${count} unique, high-quality, non-repetitive technical interview & competency multiple-choice questions for "${topicTitle}".
Context / Syllabus: ${contextText}

Rules:
1. Every question must test a distinct concept, scenario, or problem. Never repeat templates.
2. Each question must have 4 plausible options, with the correct answer distributed randomly across positions (not always first).
3. Return ONLY a valid JSON array (no markdown fences) where each object has:
   - "question_text": string
   - "options": [string, string, string, string]
   - "correct_answer": string (must match one of the 4 options verbatim)
   - "explanation": string (concise explanation of why the correct answer is right)`;

  if (backendOnline) {
    try {
      const res = await fetch(`${apiUrl}/chat/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: prompt })
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.answer || data.response || "";
        const match = raw.match(/\[[\s\S]*\]/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, count);
        }
      }
    } catch (_) {}
  }

  if (geminiApiKey) {
    const modelsToTry = [geminiModel, "gemini-2.5-flash"];
    for (const m of modelsToTry) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7 }
          })
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const match = raw.match(/\[[\s\S]*\]/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, count);
          }
        }
      } catch (_) {}
    }
  }

  return null;
}

/* Build Exact Requested Count of Questions (Fixed Core + Related Curated Questions) */
function getFixedQuestionsForCourse(course, requestedCount) {
  const count = Math.min(100, Math.max(1, requestedCount));
  const ownFixed = [...(course.fixedMcqs || [])];

  const sameCategoryPool = ALL_COURSES
    .filter(c => c.id !== course.id && c.category === course.category)
    .flatMap(c => (c.fixedMcqs || []).map(q => ({
      ...q,
      question_text: `[${c.title}] ${q.question_text}`
    })));

  const dsaAndOtherPool = ALL_COURSES
    .filter(c => c.id !== course.id && c.category !== course.category)
    .flatMap(c => (c.fixedMcqs || []).map(q => ({
      ...q,
      question_text: `[${c.title}] ${q.question_text}`
    })));

  const combined = [...ownFixed, ...shuffleArray(sameCategoryPool), ...shuffleArray(dsaAndOtherPool)];
  return finalizeQuestionOrder(combined.slice(0, count));
}

/* Curated Domain & Interview Practice Bank (Includes DSA, SWE, AI/Data, Cloud, Product, MoSPI) */
const INTERVIEW_BANK = [
  {
    domain: "Computer Science & DSA",
    question: "How do you find the Longest Substring Without Repeating Characters in O(n) time?",
    modelAnswer: "Use a sliding window with two pointers (left, right) and a hash map storing the last seen index of each character. When a duplicate appears inside the window, jump left to max(left, lastSeen[char] + 1).",
    mcq: {
      question_text: "What is the optimal time and space complexity for finding the Longest Substring Without Repeating Characters using a sliding window?",
      options: ["O(n) time and O(min(n, charset)) space", "O(n^2) time and O(1) space", "O(n log n) time and O(n^2) space", "O(2^n) time and O(n) space"],
      correct_answer: "O(n) time and O(min(n, charset)) space",
      explanation: "Each character is visited at most twice by the sliding window pointers while a hash map tracks character indices."
    }
  },
  {
    domain: "Software & Web Development",
    question: "How do you prevent N+1 query bottlenecks in a Backend / Full-Stack API?",
    modelAnswer: "Use eager loading (JOINs or ORM selectinload/joinedload), batch dataloader lookups, and inspect SQL execution plans with EXPLAIN ANALYZE.",
    mcq: {
      question_text: "What causes the N+1 query problem in backend services?",
      options: ["Executing 1 query for a parent list and N separate queries for each child record", "Using a single JOIN query", "Enabling Redis caching", "Indexing foreign keys"],
      correct_answer: "Executing 1 query for a parent list and N separate queries for each child record",
      explanation: "N+1 occurs when fetching N child items triggers N individual round-trips to the database instead of a single batched query."
    }
  },
  {
    domain: "AI & Data",
    question: "Explain how chunk size, overlap, and hybrid search affect RAG accuracy for Generative AI / LLM Engineers.",
    modelAnswer: "Smaller chunks improve embedding precision while overlap preserves cross-boundary context. Combining dense vector similarity with BM25 lexical search ensures exact acronyms and domain terms are retrieved.",
    mcq: {
      question_text: "Why combine BM25 keyword search with dense vector search in a RAG pipeline?",
      options: ["To capture both exact domain terminology and semantic meaning", "To reduce model parameter count", "To bypass token limits without chunking", "To disable cosine similarity"],
      correct_answer: "To capture both exact domain terminology and semantic meaning",
      explanation: "Hybrid retrieval pairs lexical exactness (BM25) with semantic embeddings."
    }
  },
  {
    domain: "Cloud, Infrastructure & Security",
    question: "Compare Defense-in-Depth and Principle of Least Privilege in Cloud & Cybersecurity architecture.",
    modelAnswer: "Least Privilege restricts IAM identities to only the permissions needed for their task; Defense-in-Depth layers network segmentation, WAF, encryption, EDR, and SIEM monitoring so no single control failure compromises the system.",
    mcq: {
      question_text: "Which security principle restricts an IAM role to only the minimum permissions required to perform its job?",
      options: ["Principle of Least Privilege", "Security by Obscurity", "Open Default Access", "Unrestricted Root Delegation"],
      correct_answer: "Principle of Least Privilege",
      explanation: "Least Privilege minimizes blast radius if credentials are compromised."
    }
  },
  {
    domain: "Testing, Product & Design",
    question: "How does a Technical Product Manager balance technical debt reduction with new feature delivery?",
    modelAnswer: "Quantify technical debt in terms of developer velocity drag, incident risk, or latency impact, allocate a consistent capacity percentage (e.g., 15-20%) per sprint, and tie refactoring to measurable customer outcomes.",
    mcq: {
      question_text: "How should a Technical PM justify prioritizing technical debt refactoring?",
      options: ["By linking it to measurable velocity, reliability, or user-latency gains", "By hiding it from sprint planning", "By halting all monitoring", "By avoiding engineering input"],
      correct_answer: "By linking it to measurable velocity, reliability, or user-latency gains",
      explanation: "Framing technical debt around customer and delivery outcomes aligns business and engineering stakeholders."
    }
  },
  {
    domain: "Official Statistics (MoSPI / ISS)",
    question: "Why did India shift from GDP at Factor Cost to GVA at Basic Prices in the 2011-12 National Accounts revision?",
    modelAnswer: "To align with UN SNA 2008. GVA at basic prices includes production taxes minus production subsidies, while GDP at market prices adds net product taxes.",
    mcq: {
      question_text: "Which international standard prompted India's shift to GVA at Basic Prices?",
      options: ["UN System of National Accounts (SNA 2008)", "Basel III Accord", "IFRS 17", "ILO 19th ICLS"],
      correct_answer: "UN System of National Accounts (SNA 2008)",
      explanation: "SNA 2008 recommends valuing output at basic prices and deriving GDP at market prices by adding net product taxes."
    }
  }
];

/* Per-User Storage Helpers */
function getUsersDB() {
  return JSON.parse(localStorage.getItem("gs_users_db_v4") || "{}");
}
function saveUsersDB(db) {
  localStorage.setItem("gs_users_db_v4", JSON.stringify(db));
}
let currentUserEmail = localStorage.getItem("gs_current_user_v4") || "";

function defaultUserProfile(email, name, role, interests) {
  const mastery = {};
  ALL_COURSES.forEach((c, i) => {
    mastery[c.id] = 30 + ((i * 9) % 45);
  });
  return {
    email,
    name: name || "Shobha Singh",
    role: role || "AI / Machine Learning Engineer",
    interests: interests || "DSA, Generative AI, Full-Stack Development",
    password: "",
    mastery,
    saved: ALL_COURSES.map(c => c.id),
    history: [],
    roleAnalysis: null
  };
}

function getCurrentUser() {
  if (!currentUserEmail) return null;
  const db = getUsersDB();
  if (!db[currentUserEmail]) {
    db[currentUserEmail] = defaultUserProfile(currentUserEmail, "Shobha Singh", "AI / Machine Learning Engineer", "DSA, Generative AI, Full-Stack Development");
    saveUsersDB(db);
  }
  return db[currentUserEmail];
}

function updateCurrentUser(mutatorFn) {
  if (!currentUserEmail) return;
  const db = getUsersDB();
  const user = getCurrentUser();
  mutatorFn(user);
  db[currentUserEmail] = user;
  saveUsersDB(db);
  refreshAll();
}

/* Auth UI Handlers */
function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById("tab-login").classList.toggle("active", mode === "login");
  document.getElementById("tab-signup").classList.toggle("active", mode === "signup");
  document.getElementById("signup-name-wrap").style.display = mode === "signup" ? "block" : "none";
  document.getElementById("auth-submit-btn").textContent = mode === "login" ? "Sign In to Dashboard →" : "Create Account & Enter →";
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim().toLowerCase();
  const password = document.getElementById("auth-pass").value.trim();
  const name = document.getElementById("auth-name").value.trim();
  const role = document.getElementById("auth-role").value;
  const interests = document.getElementById("auth-interests")?.value.trim();
  const errEl = document.getElementById("auth-error");
  errEl.textContent = "";

  if (!email || !password) {
    errEl.textContent = "Please enter both email and password.";
    return;
  }

  try {
    const endpoint = authMode === "signup" ? `${apiUrl}/auth/signup` : `${apiUrl}/auth/login`;
    const body = authMode === "signup"
      ? { email, password, full_name: name || email.split("@")[0] }
      : { email, password };
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.access_token) localStorage.setItem("gs_jwt_token", data.access_token);
    }
  } catch (_) {}

  const db = getUsersDB();
  if (authMode === "signup") {
    if (db[email]) {
      errEl.textContent = "Account already exists. Switch to Sign In.";
      return;
    }
    const prof = defaultUserProfile(email, name || email.split("@")[0], role, interests);
    prof.password = password;
    db[email] = prof;
    saveUsersDB(db);
  } else {
    if (!db[email]) {
      const prof = defaultUserProfile(email, email.split("@")[0], role, interests);
      prof.password = password;
      db[email] = prof;
      saveUsersDB(db);
    } else {
      if (db[email].password && db[email].password !== password) {
        errEl.textContent = "Incorrect password for this account.";
        return;
      }
      if (role) db[email].role = role;
      if (interests) db[email].interests = interests;
      saveUsersDB(db);
    }
  }

  currentUserEmail = email;
  localStorage.setItem("gs_current_user_v4", email);
  enterApp();
}

function demoLogin() {
  const email = "shobha.ai@gyanasaarthi.in";
  const selectedRole = document.getElementById("auth-role")?.value || "AI / Machine Learning Engineer";
  const selectedInterests = document.getElementById("auth-interests")?.value.trim() || "DSA, Generative AI, Full-Stack Development";
  const db = getUsersDB();
  if (!db[email]) {
    db[email] = defaultUserProfile(email, "Shobha Singh", selectedRole, selectedInterests);
  } else {
    db[email].role = selectedRole;
    if (selectedInterests) db[email].interests = selectedInterests;
  }
  saveUsersDB(db);
  currentUserEmail = email;
  localStorage.setItem("gs_current_user_v4", email);
  enterApp();
}

function logoutUser() {
  currentUserEmail = "";
  localStorage.removeItem("gs_current_user_v4");
  document.getElementById("app-shell").classList.remove("visible");
  document.getElementById("auth-screen").style.display = "flex";
}

function enterApp() {
  document.getElementById("auth-screen").style.display = "none";
  document.getElementById("app-shell").classList.add("visible");
  populateProfessionDropdowns();
  const u = getCurrentUser();
  document.getElementById("set-name").value = u.name;
  document.getElementById("set-role").value = u.role;
  if (document.getElementById("set-interests")) document.getElementById("set-interests").value = u.interests || "";
  document.getElementById("set-api").value = apiUrl;
  if (document.getElementById("set-gemini-key")) document.getElementById("set-gemini-key").value = geminiApiKey;
  if (document.getElementById("set-gemini-model")) document.getElementById("set-gemini-model").value = geminiModel;
  refreshAll();
  checkBackend();
}

/* Global Quiz & Document State */
let uploadedDocs = [];
let activeDocId = null;
let activeQuiz = [];
let qIdx = 0;
let qScore = 0;
let activeQuizSource = "cs-dsa";
let activeQuizTitle = "";

function getInitials(name) {
  return name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase() || "GS";
}

function escapeHtml(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getCourseSvg(banner) {
  const map = {
    "banner-1": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="12" y="16" width="40" height="32" rx="6" fill="#6366f1"/><path d="M24 28L19 32L24 36M40 28L45 32L40 36M34 25L30 39" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`,
    "banner-2": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="10" y="14" width="44" height="36" rx="6" fill="#3b82f6"/><rect x="18" y="34" width="6" height="10" fill="#fff"/><rect x="29" y="26" width="6" height="18" fill="#fff"/><rect x="40" y="20" width="6" height="24" fill="#fff"/></svg>`,
    "banner-3": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="20" fill="#10b981"/><path d="M22 36L29 29L35 34L44 23" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
    "banner-4": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="8" fill="#f59e0b"/><circle cx="32" cy="27" r="6" fill="#fff"/><path d="M21 44C21 37 43 37 43 44" fill="#fff"/></svg>`,
    "banner-5": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="8" fill="#a855f7"/><path d="M24 26H40M24 32H40M24 38H34" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`
  };
  return map[banner] || map["banner-1"];
}

function refreshAll() {
  const u = getCurrentUser();
  if (!u) return;

  const firstName = u.name.split(" ")[0];
  const initials = getInitials(u.name);
  document.getElementById("welcome-title").textContent = `Welcome back, ${firstName}!`;
  document.getElementById("welcome-sub").textContent = `SIH PS-101 Track • Profession: ${u.role} • Interests: ${u.interests || "All Domains"}`;
  document.getElementById("sidebar-name").textContent = u.name;
  document.getElementById("sidebar-role").textContent = u.role;
  document.getElementById("sidebar-avatar").textContent = initials;
  document.getElementById("top-avatar").textContent = initials;
  document.getElementById("saved-count-badge").textContent = u.saved.length;

  let completed = 0, inProgress = 0, skillGaps = 0, sumMastery = 0;
  ALL_COURSES.forEach(c => {
    const m = u.mastery[c.id] || 0;
    sumMastery += m;
    if (m >= c.target) completed += 1;
    else if (m > 0) inProgress += 1;
    if (m < c.target) skillGaps += 1;
  });

  document.getElementById("kpi-completed").textContent = completed;
  document.getElementById("kpi-completed-sub").textContent = `of ${ALL_COURSES.length} tracks`;
  document.getElementById("kpi-progress").textContent = inProgress;
  document.getElementById("kpi-gaps").textContent = skillGaps;
  document.getElementById("kpi-mastery").textContent = `${Math.round(sumMastery / ALL_COURSES.length)}%`;

  renderRecommendations();
  renderLibrary();
  renderSaved();
  renderCompetencies();
  renderLearningPath();
  renderHistoryTable();
  renderInterviewBank();
  if (u.roleAnalysis) renderRoleReadinessResult(u.roleAnalysis);
  syncQuizDropdown();
}

function syncQuizDropdown() {
  const sel = document.getElementById("quiz-module-select");
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = "";

  if (uploadedDocs.length > 0) {
    const grpDoc = document.createElement("optgroup");
    grpDoc.label = "Uploaded Documents (AI Generated)";
    uploadedDocs.forEach(d => {
      const opt = document.createElement("option");
      opt.value = `doc:${d.id}`;
      opt.textContent = `📄 ${d.title} (${d.content.length.toLocaleString()} chars)`;
      grpDoc.appendChild(opt);
    });
    sel.appendChild(grpDoc);
  }

  const categories = ["Computer Science & DSA", "Software & Web Development", "AI & Data", "Cloud, Infrastructure & Security", "Testing, Product & Design", "Official Statistics"];
  categories.forEach(cat => {
    const grp = document.createElement("optgroup");
    grp.label = `${cat} Role Quizzes`;
    ALL_COURSES.filter(c => c.category === cat).forEach(c => {
      const opt = document.createElement("option");
      opt.value = String(c.id);
      opt.textContent = `${c.title} Role Quiz`;
      grp.appendChild(opt);
    });
    sel.appendChild(grp);
  });

  const grpInt = document.createElement("optgroup");
  grpInt.label = "Domain & Interview Practice";
  const optInt = document.createElement("option");
  optInt.value = "interview:all";
  optInt.textContent = "🎯 All Domain & DSA Interview Questions";
  grpInt.appendChild(optInt);
  sel.appendChild(grpInt);

  if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
}

function buildCourseCard(c) {
  const u = getCurrentUser();
  const m = u.mastery[c.id] || 0;
  const gap = Math.max(0, c.target - m);
  const isSaved = u.saved.includes(c.id);
  const btnLabel = m >= c.target ? "Review Role Quiz →" : "Take Role Quiz →";

  return `
    <div class="course-card">
      <div class="card-banner ${c.banner}" style="cursor:pointer;" onclick="openCourseDrawer('${c.id}')">
        <div style="margin:auto;">${getCourseSvg(c.banner)}</div>
        <button class="bookmark-btn ${isSaved ? "saved" : ""}" title="Toggle Saved Course" onclick="event.stopPropagation();toggleSave('${c.id}')">${isSaved ? "★" : "☆"}</button>
      </div>
      <div class="card-body">
        <div class="tag-row">
          <span class="skill-tag">${escapeHtml(c.category)}</span>
          <span class="gap-tag">${gap > 0 ? `${gap} pt gap` : "Target Met"}</span>
        </div>
        <div class="card-title" style="cursor:pointer;" onclick="openCourseDrawer('${c.id}')">${escapeHtml(c.title)}</div>
        <div style="font-size:0.8rem;color:var(--muted);line-height:1.4;">${escapeHtml(c.summary)}</div>
        <div class="card-meta">◷ ${c.duration} &nbsp;•&nbsp; Mastery: ${m}% / ${c.target}%</div>
        <div style="display:flex;gap:8px;margin-top:auto;">
          <button class="btn btn-outline" style="padding:8px 10px;font-size:0.8rem;" onclick="openCourseDrawer('${c.id}')">Quick Revision</button>
          <button class="btn" style="flex:1;padding:8px 10px;font-size:0.82rem;" onclick="launchQuiz('${c.id}', false)">${btnLabel}</button>
        </div>
      </div>
    </div>
  `;
}

/* Recommend roles matching user's selected Profession Dropdown + Interests + DSA */
function renderRecommendations() {
  const u = getCurrentUser();
  const selectedCourse = ALL_COURSES.find(c => c.title.toLowerCase() === (u.role || "").toLowerCase());
  const profTokens = `${u.role} ${u.interests || ""}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);

  const scored = ALL_COURSES.map(c => {
    const isExactRole = selectedCourse && c.id === selectedCourse.id ? 200 : 0;
    const isDsa = c.id === "cs-dsa" ? 90 : 0;
    const isSameCategory = selectedCourse && c.category === selectedCourse.category ? 60 : 0;
    const hay = `${c.title} ${c.category} ${c.summary}`.toLowerCase();
    const relevance = profTokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 25 : 0), 0);
    const gap = Math.max(0, c.target - (u.mastery[c.id] || 0));
    return { c, score: isExactRole + isDsa + isSameCategory + relevance + gap };
  }).sort((a, b) => b.score - a.score);

  document.getElementById("rec-grid").innerHTML = scored.slice(0, 6).map(x => buildCourseCard(x.c)).join("");
}

function renderLibrary() {
  const q = (document.getElementById("lib-search")?.value || "").toLowerCase();
  const cat = document.getElementById("lib-cat")?.value || "all";
  const filtered = ALL_COURSES.filter(c =>
    (cat === "all" || c.category === cat) &&
    (c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))
  );
  document.getElementById("library-grid").innerHTML = filtered.map(buildCourseCard).join("");
}

function renderSaved() {
  const u = getCurrentUser();
  const cat = document.getElementById("saved-cat")?.value || "all";
  const savedCourses = ALL_COURSES.filter(c => u.saved.includes(c.id) && (cat === "all" || c.category === cat));
  const el = document.getElementById("saved-grid");
  el.innerHTML = savedCourses.length
    ? savedCourses.map(buildCourseCard).join("")
    : `<p style="color:var(--muted);">No saved courses in this category. Click ☆ on any card in Course Library to bookmark it.</p>`;
}

function renderCompetencies() {
  const u = getCurrentUser();
  const grid = document.getElementById("comp-grid");
  const analyticsGrid = document.getElementById("analytics-comp-grid");

  const selectedCourse = ALL_COURSES.find(c => c.title.toLowerCase() === (u.role || "").toLowerCase());
  const prioritized = [...ALL_COURSES].sort((a, b) => {
    const aScore = (selectedCourse && a.id === selectedCourse.id ? 3 : 0) + (a.id === "cs-dsa" ? 2 : 0) + (selectedCourse && a.category === selectedCourse.category ? 1 : 0);
    const bScore = (selectedCourse && b.id === selectedCourse.id ? 3 : 0) + (b.id === "cs-dsa" ? 2 : 0) + (selectedCourse && b.category === selectedCourse.category ? 1 : 0);
    return bScore - aScore;
  });

  const renderBars = (list) => list.map(c => {
    const m = u.mastery[c.id] || 0;
    return `
      <div class="comp-item">
        <div class="comp-labels">
          <strong>${escapeHtml(c.title)}</strong>
          <span style="color:var(--muted);">${m}% / ${c.target}% target</span>
        </div>
        <div class="comp-track"><div class="comp-fill" style="width:${Math.min(100, m)}%"></div></div>
      </div>
    `;
  }).join("");

  grid.innerHTML = renderBars(prioritized.slice(0, 8));
  if (analyticsGrid) analyticsGrid.innerHTML = renderBars(ALL_COURSES);
}

/* Priority-Ordered Learning Path UI — Clicking opens Quick Revision + Practice MCQs Drawer */

function renderHistoryTable() {
  const u = getCurrentUser();
  const tbody = document.getElementById("history-tbody");
  if (!tbody) return;
  if (!u.history || u.history.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);">No quizzes attempted yet. Take any role, DSA, document, or interview quiz to record your progress!</td></tr>`;
    return;
  }
  tbody.innerHTML = [...u.history].reverse().map(h => `
    <tr>
      <td><strong>${escapeHtml(h.title)}</strong></td>
      <td>${escapeHtml(h.type)}</td>
      <td>${h.score} / ${h.total}</td>
      <td><span class="skill-tag">${h.pct}%</span></td>
      <td style="color:var(--muted);">${escapeHtml(h.date)}</td>
    </tr>
  `).join("");
}

function toggleSave(id) {
  updateCurrentUser(u => {
    if (u.saved.includes(id)) u.saved = u.saved.filter(x => x !== id);
    else u.saved.push(id);
  });
}

function switchView(viewId, titleText, btn) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  document.getElementById("page-title").textContent = titleText;
  if (btn) btn.classList.add("active");
}

/* STRICT ROLE-BASED CRITERIA ANALYZER (Rejects unrelated non-role documents) */
function clearRoleCriteria() {
  const fileInput = document.getElementById("role-file");
  const textArea = document.getElementById("role-text");
  const box = document.getElementById("role-result-box");
  if (fileInput) fileInput.value = "";
  if (textArea) textArea.value = "";
  if (box) {
    box.style.display = "none";
    box.innerHTML = "";
  }
  updateCurrentUser(usr => { usr.roleAnalysis = null; });
}

async function analyzeRoleCriteria() {
  const fileInput = document.getElementById("role-file");
  const textArea = document.getElementById("role-text");
  let criteriaText = textArea.value.trim();
  let sourceFileName = "";

  if (fileInput.files.length > 0) {
    const f = fileInput.files[0];
    sourceFileName = f.name;
    if (backendOnline) {
      try {
        const fd = new FormData();
        fd.append("file", f);
        const res = await fetch(`${apiUrl}/documents/upload`, { method: "POST", body: fd });
        if (res.ok) {
          const doc = await res.json();
          criteriaText = (criteriaText + "\n" + (doc.content || "")).trim();
        }
      } catch (_) {}
    }
    if (!criteriaText && f.name.toLowerCase().endsWith(".txt")) {
      criteriaText = await f.text();
    }
    if (!criteriaText) {
      criteriaText = f.name;
    }
  }

  if (!criteriaText) {
    alert("Please upload a Role Criteria / Job Description file or paste the required skills.");
    return;
  }

  const lower = criteriaText.toLowerCase();
  const u = getCurrentUser();

  // Check if document/text actually contains role criteria, skills, or competency indicators
  const roleContextWords = [
    "role", "responsibilities", "qualifications", "requirements", "competency", "competencies",
    "skills", "proficiency", "experience", "developer", "engineer", "analyst", "architect",
    "manager", "designer", "administrator", "scientist", "mospi", "statistical", "igot",
    "dsa", "algorithms", "backend", "frontend", "cloud", "security", "database", "target"
  ];
  const hasRoleContext = roleContextWords.some(w => lower.includes(w));
  const matched = ALL_COURSES.filter(c => c.keywords.some(kw => lower.includes(kw)));

  // Reject unrelated documents (e.g., medical/clinical papers or random PDFs with no role criteria)
  if (!hasRoleContext || matched.length === 0) {
    const invalidAnalysis = {
      invalid: true,
      fileName: sourceFileName || "Pasted Text",
      snippet: criteriaText.slice(0, 140) + (criteriaText.length > 140 ? "..." : "")
    };
    updateCurrentUser(usr => { usr.roleAnalysis = invalidAnalysis; });
    return;
  }

  const pctMatch = criteriaText.match(/(\d{2})\s*%/);
  const customBenchmark = pctMatch ? Math.min(95, Math.max(60, parseInt(pctMatch[1], 10))) : null;

  const breakdown = matched.slice(0, 8).map(c => {
    const current = u.mastery[c.id] || 0;
    const required = customBenchmark || c.target;
    const gap = Math.max(0, required - current);
    return {
      courseId: c.id,
      skill: c.category,
      title: c.title,
      current,
      required,
      gap,
      needToLearn: c.summary
    };
  });

  const avgCurrent = Math.round(breakdown.reduce((s, b) => s + b.current, 0) / breakdown.length);
  const avgRequired = Math.round(breakdown.reduce((s, b) => s + b.required, 0) / breakdown.length);

  const analysis = {
    invalid: false,
    roleSnippet: criteriaText.slice(0, 140) + (criteriaText.length > 140 ? "..." : ""),
    avgCurrent,
    avgRequired,
    breakdown
  };

  updateCurrentUser(usr => { usr.roleAnalysis = analysis; });
}

function renderRoleReadinessResult(analysis) {
  const box = document.getElementById("role-result-box");
  if (!box || !analysis) return;
  box.style.display = "block";

  if (analysis.invalid) {
    box.innerHTML = `
      <div class="panel" style="border-left:4px solid var(--red);background:rgba(239,68,68,0.06);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div>
            <span class="skill-tag" style="background:rgba(239,68,68,0.14);color:var(--red);">Invalid Role Criteria Document</span>
            <h3 style="margin-top:8px;font-size:1.12rem;color:var(--red);">No Role Requirements or Competency Criteria Detected</h3>
            <p style="color:var(--muted);font-size:0.88rem;margin-top:6px;line-height:1.5;">
              The uploaded input (<strong>${escapeHtml(analysis.fileName)}</strong>: <em>"${escapeHtml(analysis.snippet)}"</em>) does not contain job role requirements, target competencies, or technical skill criteria. Please upload a valid Role Description / Competency Matrix or paste required skills above.
            </p>
          </div>
          <button class="btn btn-outline" onclick="clearRoleCriteria()">Clear & Upload Valid Role Criteria</button>
        </div>
      </div>
    `;
    return;
  }

  const ready = analysis.avgCurrent >= analysis.avgRequired;
  box.innerHTML = `
    <div class="panel" style="border-left:4px solid ${ready ? "var(--green)" : "var(--primary)"};">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div>
          <span class="skill-tag">Role Readiness Assessment</span>
          <h3 style="margin-top:8px;font-size:1.2rem;">
            Overall Readiness Rating: <span style="color:var(--primary);">${analysis.avgCurrent}%</span> current knowledge vs <span style="color:var(--green);">${analysis.avgRequired}%</span> required
          </h3>
          <p style="color:var(--muted);font-size:0.86rem;margin-top:4px;">Analyzed Criteria: "${escapeHtml(analysis.roleSnippet)}"</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline" onclick="clearRoleCriteria()">Clear</button>
          <button class="btn" onclick="launchRoleDiagnostic()">☑ Take Role Diagnostic Quiz</button>
        </div>
      </div>

      <h4 style="margin:18px 0 10px;font-size:1rem;">What You Need to Learn & Competency Rating Breakdown:</h4>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${analysis.breakdown.map(b => `
          <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <strong>${escapeHtml(b.title)} (${escapeHtml(b.skill)})</strong>
              <span class="skill-tag" style="background:${b.gap === 0 ? "var(--green-soft)" : "var(--amber-soft)"};color:${b.gap === 0 ? "var(--green)" : "var(--amber)"};">
                You are at ${b.current}% • ${b.required}% required ${b.gap > 0 ? `(${b.gap}% gap)` : "(Benchmark Met)"}
              </span>
            </div>
            <p style="font-size:0.86rem;color:var(--muted);margin-top:6px;"><strong>What You Need to Learn:</strong> ${escapeHtml(b.needToLearn)}</p>
            <div style="margin-top:10px;display:flex;gap:8px;">
              <button class="btn" style="padding:6px 12px;font-size:0.8rem;" onclick="launchQuiz('${b.courseId}', false)">Verify Knowledge via Role Quiz →</button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function getSelectedQuestionCount() {
  const customInput = document.getElementById("quiz-custom-count");
  if (customInput && customInput.value.trim() !== "") {
    return Math.min(100, Math.max(1, parseInt(customInput.value, 10) || 10));
  }
  return Math.min(100, Math.max(1, parseInt(document.getElementById("quiz-count")?.value || "5", 10)));
}

function launchRoleDiagnostic() {
  const u = getCurrentUser();
  const count = getSelectedQuestionCount();
  const ids = (u.roleAnalysis?.breakdown || []).map(b => b.courseId);
  const matched = ALL_COURSES.filter(c => ids.length === 0 || ids.includes(c.id));
  const questions = finalizeQuestionOrder(matched.flatMap(c => c.fixedMcqs || [])).slice(0, count);

  activeQuizSource = ids.length ? String(ids[0]) : "cs-dsa";
  activeQuizTitle = "Role-Based Criteria Diagnostic Quiz";
  activeQuiz = questions;
  qIdx = 0;
  qScore = 0;
  switchView("view-quiz", "Quiz Generator", document.querySelector('[data-view="view-quiz"]'));
  document.getElementById("quiz-header").textContent = `${activeQuizTitle} (${activeQuiz.length} Questions)`;
  renderQuizStep();
}

/* DOMAIN & INTERVIEW PRACTICE BANK */
function renderInterviewBank() {
  const box = document.getElementById("interview-list");
  if (!box) return;
  const domainFilter = document.getElementById("interview-domain")?.value || "all";
  const items = INTERVIEW_BANK.filter(i => domainFilter === "all" || i.domain === domainFilter);

  box.innerHTML = items.map((item, idx) => `
    <div class="panel" style="margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
        <span class="skill-tag">${escapeHtml(item.domain)}</span>
        <button class="btn btn-outline" style="padding:5px 12px;font-size:0.8rem;" onclick="launchInterviewQuiz('${escapeHtml(item.domain)}')">Practice Domain Quiz →</button>
      </div>
      <h4 style="font-size:1.02rem;line-height:1.45;">Q${idx + 1}. ${escapeHtml(item.question)}</h4>
      <details style="margin-top:10px;">
        <summary style="cursor:pointer;color:var(--primary);font-weight:600;font-size:0.88rem;">Reveal Model Interview Answer</summary>
        <div class="explanation" style="margin-top:8px;">${escapeHtml(item.modelAnswer)}</div>
      </details>
    </div>
  `).join("");
}

function launchInterviewQuiz(domainFilter) {
  const count = getSelectedQuestionCount();
  const items = INTERVIEW_BANK.filter(i => !domainFilter || domainFilter === "all" || i.domain === domainFilter);
  const baseMcqs = items.map(i => i.mcq);
  const expanded = [...baseMcqs, ...ALL_COURSES.flatMap(c => c.fixedMcqs || [])];
  activeQuizSource = "interview:all";
  activeQuizTitle = `Domain & DSA Interview Quiz (${domainFilter || "All Domains"})`;
  activeQuiz = finalizeQuestionOrder(expanded.slice(0, count));
  qIdx = 0;
  qScore = 0;
  switchView("view-quiz", "Quiz Generator", document.querySelector('[data-view="view-quiz"]'));
  document.getElementById("quiz-header").textContent = `${activeQuizTitle} (${activeQuiz.length} Questions)`;
  renderQuizStep();
}

/* QUIZ GENERATOR: Exact Selected Count + Fixed Core + Gemini 3.5 Fresh Generation */
function buildLocalDocQuestions(doc, count) {
  const maxQ = Math.min(100, Math.max(1, count));
  const rawSentences = doc.content
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length >= 45 && s.length <= 240 && /[a-zA-Z]{4,}/.test(s));

  const pool = rawSentences.length >= 1 ? rawSentences : [
    `${doc.title} covers structured concepts and technical specifications across its sections.`
  ];

  const generated = [];
  for (let i = 0; i < Math.min(maxQ, pool.length); i++) {
    const targetSentence = pool[i];
    const words = targetSentence.split(" ").filter(w => w.replace(/[^a-zA-Z]/g, "").length >= 5);
    const keyword = (words[Math.floor(words.length / 2)] || "Concept").replace(/[^a-zA-Z0-9-]/g, "");
    const masked = targetSentence.replace(keyword, "________");

    const distractors = [
      "Unverified External Baseline",
      "Secondary Residual Index",
      "Provisional Aggregate Factor",
      "Non-Parametric Control Metric"
    ].filter(d => d.toLowerCase() !== keyword.toLowerCase()).slice(0, 3);

    generated.push({
      question_text: `Based on '${doc.title}', which term accurately completes this statement?\n"${masked}"`,
      options: shuffleArray([keyword, ...distractors]),
      correct_answer: keyword,
      explanation: `In '${doc.title}', the exact statement reads: "${targetSentence}" — making '${keyword}' the accurate term.`
    });
  }
  return generated;
}

async function launchQuiz(sourceVal, useGemini35 = false) {
  activeQuizSource = String(sourceVal);
  const navBtn = document.querySelector('[data-view="view-quiz"]');
  switchView("view-quiz", "Quiz Generator", navBtn);
  syncQuizDropdown();
  if ([...document.getElementById("quiz-module-select").options].some(o => o.value === activeQuizSource)) {
    document.getElementById("quiz-module-select").value = activeQuizSource;
  }

  const requestedCount = getSelectedQuestionCount();
  const body = document.getElementById("quiz-body");

  if (useGemini35 && !backendOnline && !geminiApiKey) {
    body.innerHTML = `
      <div class="explanation" style="border-left:4px solid var(--amber);">
        <strong>Gemini 3.5 API Key or Backend Required</strong><br/>
        To generate live questions from <strong>${escapeHtml(geminiModel)}</strong>, either start your FastAPI backend on port 8000 or paste your Gemini API key in <strong>Profile & API</strong> settings. Loading curated fixed questions instead...
      </div>
    `;
  } else if (useGemini35) {
    body.innerHTML = `<p style="color:var(--primary);font-weight:600;">✦ Generating ${requestedCount} fresh, up-to-date questions via ${escapeHtml(geminiModel)}...</p>`;
  }

  if (activeQuizSource === "interview:all") {
    launchInterviewQuiz("all");
    return;
  }

  if (activeQuizSource.startsWith("doc:")) {
    const docId = parseInt(activeQuizSource.split(":")[1], 10);
    const doc = uploadedDocs.find(d => d.id === docId) || uploadedDocs[uploadedDocs.length - 1];
    if (!doc) {
      body.innerHTML = `<p style="color:var(--red);">No uploaded document found. Upload a file in AI Tutor first.</p>`;
      return;
    }
    activeQuizTitle = `Document Quiz: ${doc.title}`;
    let questions = null;

    if (useGemini35 || backendOnline || geminiApiKey) {
      questions = await generateQuestionsViaGemini35(doc.title, doc.content.slice(0, 12000), requestedCount);
    }
    if (!questions || questions.length === 0) {
      questions = buildLocalDocQuestions(doc, requestedCount);
    }

    activeQuiz = finalizeQuestionOrder(questions.slice(0, requestedCount));
  } else {
    const course = ALL_COURSES.find(x => String(x.id) === activeQuizSource) || ALL_COURSES[0];
    activeQuizTitle = `${course.title} Role Quiz`;
    let questions = null;

    if (useGemini35) {
      questions = await generateQuestionsViaGemini35(course.title, course.summary, requestedCount);
    }

    if (!questions || questions.length === 0) {
      questions = getFixedQuestionsForCourse(course, requestedCount);
    } else {
      questions = finalizeQuestionOrder(questions.slice(0, requestedCount));
    }

    activeQuiz = questions;
  }

  document.getElementById("quiz-header").textContent = `${activeQuizTitle} (${activeQuiz.length} Questions${useGemini35 ? " • Gemini 3.5" : " • Curated Fixed Bank"})`;
  qIdx = 0;
  qScore = 0;
  renderQuizStep();
}

function renderQuizStep() {
  const body = document.getElementById("quiz-body");
  if (qIdx >= activeQuiz.length) {
    const pct = Math.round((qScore / activeQuiz.length) * 100);
    const quizType = activeQuizSource.startsWith("doc:") ? "Document Quiz" : (activeQuizSource.startsWith("interview") ? "Interview Prep" : "Role / DSA Quiz");

    updateCurrentUser(u => {
      if (!activeQuizSource.startsWith("doc:") && !activeQuizSource.startsWith("interview")) {
        const prev = u.mastery[activeQuizSource] || 0;
        u.mastery[activeQuizSource] = Math.min(100, Math.max(prev, pct));
      }
      u.history.push({
        date: new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        title: activeQuizTitle || "Assessment",
        type: quizType,
        score: qScore,
        total: activeQuiz.length,
        pct
      });
    });

    body.innerHTML = `
      <h4>Assessment Completed & Saved to Your Account!</h4>
      <p style="margin:10px 0;font-size:1.05rem;">You scored <strong>${qScore} / ${activeQuiz.length} (${pct}%)</strong>. View full attempt history under <strong>Analytics & History</strong>.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn" onclick="launchQuiz('${activeQuizSource}', false)">Retake Fixed Quiz</button>
        <button class="btn btn-outline" onclick="launchQuiz('${activeQuizSource}', true)">✦ Generate Fresh Questions via Gemini 3.5</button>
      </div>
    `;
    return;
  }

  const q = activeQuiz[qIdx];
  const letters = ["A", "B", "C", "D"];
  body.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;color:var(--muted);margin-bottom:8px;">
      <span>Question ${qIdx + 1} of ${activeQuiz.length} • Score: ${qScore}</span>
      <button class="btn btn-outline" style="padding:4px 10px;font-size:0.78rem;" onclick="qIdx=activeQuiz.length;renderQuizStep()">Finish & Save Early</button>
    </div>
    <h4 style="font-size:1.05rem;line-height:1.45;white-space:pre-line;">${escapeHtml(q.question_text)}</h4>
    <div id="opt-wrap"></div>
    <div id="exp-wrap"></div>
  `;
  const wrap = document.getElementById("opt-wrap");
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "option-btn";
    b.dataset.rawOpt = opt;
    b.textContent = `${letters[i] || ""}. ${opt}`;
    b.onclick = () => {
      document.querySelectorAll(".option-btn").forEach(x => {
        x.disabled = true;
        if (x.dataset.rawOpt === q.correct_answer) x.classList.add("correct");
      });

      const isCorrect = opt === q.correct_answer;
      let feedbackHTML = "";
      if (isCorrect) {
        qScore += 1;
        feedbackHTML = `
          <div class="explanation" style="border-left:4px solid var(--green);">
            <strong style="color:var(--green);">✓ Correct!</strong><br/>
            ${escapeHtml(q.explanation || "Your answer matches the verified reference material.")}
          </div>
        `;
      } else {
        b.classList.add("wrong");
        feedbackHTML = `
          <div class="explanation" style="border-left:4px solid var(--red);">
            <strong style="color:var(--red);">✗ Incorrect — You selected: "${escapeHtml(opt)}"</strong><br/>
            <div style="margin-top:6px;"><strong style="color:var(--green);">✓ Correct Answer: "${escapeHtml(q.correct_answer)}"</strong></div>
            <div style="margin-top:6px;"><strong>Why:</strong> "${escapeHtml(opt)}" is not accurate here. ${escapeHtml(q.explanation || `The correct answer is "${q.correct_answer}".`)}</div>
          </div>
        `;
      }

      document.getElementById("exp-wrap").innerHTML = `
        ${feedbackHTML}
        <button class="btn" style="margin-top:12px;" onclick="qIdx++;renderQuizStep()">Next Question →</button>
      `;
    };
    wrap.appendChild(b);
  });
}

/* Automatic Instant File Selection -> Immediately Shows Summarize & Create Quiz Options */
async function handleDocFileSelected() {
  const fi = document.getElementById("doc-file");
  const out = document.getElementById("doc-status");
  if (!fi.files.length) return;

  const file = fi.files[0];
  out.textContent = `Processing '${file.name}'...`;

  try {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${apiUrl}/documents/upload`, { method: "POST", body: fd });
    if (res.ok) {
      backendOnline = true;
      const pill = document.getElementById("backend-pill");
      pill.className = "status-pill online";
      pill.textContent = "● FastAPI Live (8000)";

      const doc = await res.json();
      const entry = { id: doc.id || Date.now(), title: doc.title || file.name, content: doc.content || "" };
      uploadedDocs.push(entry);
      activeDocId = entry.id;
      syncQuizDropdown();

      out.innerHTML = `Ready: <strong>'${escapeHtml(entry.title)}'</strong> (${entry.content.length.toLocaleString()} chars)`;
      document.getElementById("doc-actions").style.display = "flex";
      document.getElementById("chat-window").innerHTML += `<div class="msg bot">📄 Loaded <strong>${escapeHtml(entry.title)}</strong>. Choose <strong>Summarize Document</strong> or <strong>Create Gemini Quiz on Doc</strong> above, or ask any question below!</div>`;
      return;
    }
  } catch (_) {}

  // Offline / browser-direct handling so the two action buttons always appear immediately
  let content = "";
  if (file.name.toLowerCase().endsWith(".txt") || file.name.toLowerCase().endsWith(".md")) {
    content = await file.text();
  } else {
    content = `Document '${file.name}' uploaded in standalone mode. Key topics and sections from ${file.name} are ready for summarization and quiz generation.`;
  }

  const entry = { id: Date.now(), title: file.name, content };
  uploadedDocs.push(entry);
  activeDocId = entry.id;
  syncQuizDropdown();

  out.innerHTML = `Ready: <strong>'${escapeHtml(entry.title)}'</strong>`;
  document.getElementById("doc-actions").style.display = "flex";
}

function localSummarizeDoc(doc) {
  const sentences = doc.content
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 40);
  const top = sentences.slice(0, 5);
  return `Summary of '${doc.title}':\n\n` + top.map((s, i) => `${i + 1}. ${s}`).join("\n");
}

function localAnswerFromDoc(doc, question) {
  const keywords = question.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(w => w.length > 3);
  const sentences = doc.content
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const scored = sentences.map(s => {
    const low = s.toLowerCase();
    const hits = keywords.reduce((acc, k) => acc + (low.includes(k) ? 1 : 0), 0);
    return { s, hits };
  }).filter(x => x.hits > 0).sort((a, b) => b.hits - a.hits);

  if (scored.length > 0) {
    return `From '${doc.title}':\n\n• ` + scored.slice(0, 3).map(x => x.s).join("\n• ");
  }
  return `I searched '${doc.title}', but couldn't find an exact keyword match offline. Start FastAPI on port 8000 or add your Gemini API Key in Profile & API settings for full document Q&A.`;
}

async function summarizeUploadedDoc() {
  const doc = uploadedDocs.find(d => d.id === activeDocId) || uploadedDocs[uploadedDocs.length - 1];
  if (!doc) { alert("Please choose a document first!"); return; }

  const sumBox = document.getElementById("doc-summary-box");
  sumBox.style.display = "block";
  sumBox.innerHTML = `<p style="color:var(--primary);font-weight:600;">✦ Summarizing '${escapeHtml(doc.title)}'...</p>`;

  let summaryText = null;
  if (backendOnline) {
    try {
      const prompt = `Provide a clear, structured executive summary and 5 key bullet takeaways of the uploaded document '${doc.title}'.\n\nDocument Content:\n${doc.content.slice(0, 14000)}`;
      const res = await fetch(`${apiUrl}/chat/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: prompt, document_id: doc.id })
      });
      if (res.ok) {
        const data = await res.json();
        summaryText = data.answer || data.response || null;
      }
    } catch (_) {}
  }

  if (!summaryText) summaryText = localSummarizeDoc(doc);

  sumBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong>✦ Summary: ${escapeHtml(doc.title)}</strong>
      <button class="btn btn-outline" style="padding:4px 10px;font-size:0.78rem;" onclick="launchQuiz('doc:${doc.id}', true)">Create Gemini Quiz from Doc →</button>
    </div>
    <div style="white-space:pre-line;font-size:0.9rem;line-height:1.55;">${escapeHtml(summaryText)}</div>
  `;
}

async function sendChat() {
  const inp = document.getElementById("chat-input");
  const win = document.getElementById("chat-window");
  const text = inp.value.trim();
  if (!text) return;

  win.innerHTML += `<div class="msg user">${escapeHtml(text)}</div>`;
  inp.value = "";
  win.scrollTop = win.scrollHeight;

  const activeDoc = uploadedDocs.find(d => d.id === activeDocId) || uploadedDocs[uploadedDocs.length - 1];
  const q = text.toLowerCase();
  let reply = null;

  if (backendOnline) {
    try {
      const payload = activeDoc
        ? {
            question: `Using the uploaded document '${activeDoc.title}' as primary context, answer this question clearly:\n${text}\n\nDocument Excerpt:\n${activeDoc.content.slice(0, 12000)}`,
            document_id: activeDoc.id
          }
        : { question: text };

      const res = await fetch(`${apiUrl}/chat/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        reply = data.answer || data.response || null;
      }
    } catch (_) {}
  }

  if (!reply) {
    if (activeDoc) {
      if (q.includes("summar")) reply = localSummarizeDoc(activeDoc);
      else reply = localAnswerFromDoc(activeDoc, text);
    } else {
      reply = "Choose a PDF/DOCX/TXT above to summarize or quiz it, or ask me anything across DSA, Software Engineering, AI/Data, Cloud/Security, Product, or MoSPI statistics.";
    }
  }

  win.innerHTML += `<div class="msg bot" style="white-space:pre-line;">${escapeHtml(reply)}</div>`;
  win.scrollTop = win.scrollHeight;
}

async function checkBackend() {
  const pill = document.getElementById("backend-pill");
  try {
    const res = await fetch(`${apiUrl}/health`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      backendOnline = true;
      pill.className = "status-pill online";
      pill.textContent = "● FastAPI Live (8000)";
      return;
    }
  } catch (_) {}
  backendOnline = false;
  pill.className = "status-pill";
  pill.textContent = geminiApiKey ? "● Gemini 3.5 Ready" : "● SIH PS-101 Active";
}

function toggleTheme() { document.body.classList.toggle("dark"); }
function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("collapsed");
  document.getElementById("main-wrap").classList.toggle("expanded");
}

function saveProfile() {
  const newName = document.getElementById("set-name").value.trim();
  const newRole = document.getElementById("set-role").value;
  const newInterests = document.getElementById("set-interests")?.value.trim();
  apiUrl = (document.getElementById("set-api").value.trim() || apiUrl).replace(/\/$/, "");
  geminiApiKey = (document.getElementById("set-gemini-key")?.value || "").trim();
  geminiModel = document.getElementById("set-gemini-model")?.value || "gemini-3.5-flash";

  localStorage.setItem("gs_api_url", apiUrl);
  localStorage.setItem("gs_gemini_key", geminiApiKey);
  localStorage.setItem("gs_gemini_model", geminiModel);

  updateCurrentUser(u => {
    if (newName) u.name = newName;
    if (newRole) u.role = newRole;
    if (newInterests !== undefined) u.interests = newInterests;
  });
  checkBackend();
  alert("Profile, Profession, Gemini 3.5 & API settings saved! Recommendations & Learning Path updated.");
}

window.addEventListener("DOMContentLoaded", () => {
  const now = new Date();
  document.getElementById("today-date").textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  populateProfessionDropdowns();
  if (currentUserEmail) enterApp();
});

function renderLearningPath() {
  const u = getCurrentUser();
  const box = document.getElementById("path-list");
  const sub = document.getElementById("path-subtitle");
  if (!u || !box) return;

  if (sub) {
    sub.textContent = "PS-101 Base + Additive Track for " + u.role + ". Click any step for Quick Revision & MCQs.";
  }

  const selectedCourse = ALL_COURSES.find(
    c => c.title.toLowerCase() === (u.role || "").toLowerCase()
  );

  const combined = [
    ...(selectedCourse ? [selectedCourse] : []),
    ...ALL_COURSES.filter(c => selectedCourse && c.category === selectedCourse.category),
    ...CORE_CS_COURSES,
    ...MOSPI_COURSES.slice(0, 3)
  ];

  const uniqueMap = new Map();
  combined.forEach(c => uniqueMap.set(c.id, c));

  const ordered = [...uniqueMap.values()].sort((a, b) => {
    const gapA = Math.max(0, a.target - (u.mastery[a.id] || 0));
    const gapB = Math.max(0, b.target - (u.mastery[b.id] || 0));
    return gapB - gapA;
  });

  box.innerHTML = ordered.map((c, idx) => {
    const m = u.mastery[c.id] || 0;
    const gap = Math.max(0, c.target - m);
    const statusText = gap === 0 ? "Completed" : (m > 35 ? "In progress" : "Not started");
    const trackLabel = c.igotUrl ? "PS / iGOT Base" : "SIH PS-101 Additive (DSA/Role)";

    return `
      <div class="lp-row" onclick="openCourseDrawer('${c.id}')">
        <div class="lp-left">
          <div class="lp-num">${idx + 1}</div>
          <div>
            <div class="lp-title">${escapeHtml(c.title)}</div>
            <div class="lp-sub">${trackLabel} · ${gap} point gap · ${statusText}</div>
          </div>
        </div>
        <div class="lp-arrow">→</div>
      </div>
    `;
  }).join("");
}

function openCourseDrawer(courseId) {
  const c = ALL_COURSES.find(x => x.id === courseId) || ALL_COURSES[0];
  const u = getCurrentUser();
  const m = u ? (u.mastery[c.id] || 0) : 35;
  const notes = c.revisionNotes || [c.summary];
  const mcqCount = Math.max(3, (c.fixedMcqs || []).length);

  document.getElementById("drawer-title").textContent = c.title;
  document.getElementById("drawer-banner").className = `drawer-banner ${c.banner}`;
  document.getElementById("drawer-banner").innerHTML = getCourseSvg(c.banner);

  const layerBadge = c.igotUrl
    ? `${c.provider} · ${c.duration} · Base PS / iGOT`
    : `${c.provider} · ${c.duration} · SIH PS-101 Additive`;
  document.getElementById("drawer-meta").textContent = layerBadge;
  document.getElementById("drawer-pill").textContent =
    `${c.category} · ${m}% estimated mastery · ${c.target}% role target`;

  const extLink = document.getElementById("drawer-ext-link");
  if (c.igotUrl) {
    extLink.style.display = "flex";
    extLink.href = c.igotUrl;
    extLink.textContent = "Open course on iGOT ↗";
  } else {
    extLink.style.display = "none";
  }

  document.getElementById("drawer-revision").innerHTML =
    notes.map(n => `<p>${escapeHtml(n)}</p>`).join("");

  const quizBtn = document.getElementById("drawer-quiz-btn");
  quizBtn.textContent = `Practice ${mcqCount} MCQs`;
  quizBtn.onclick = () => {
    closeCourseDrawer();
    launchQuiz(c.id, false);
  };

  document.getElementById("course-drawer").classList.add("open");
}

const SIH_ADDITIVE_MODULES = [
  {
    id: "sih-dsa-core",
    skill: "Algorithms & DS",
    title: "Data Structures & Algorithms (DSA)",
    duration: "4h 45m",
    provider: "Gyana Saarthi · SIH PS-101 Additive",
    category: "Computer Science & DSA",
    scope: "additive_extension",
    target: 90,
    initialMastery: 30,
    keywords: ["dsa", "arrays", "trees", "graphs", "dp", "complexity"],
    banner: "banner-5",
    summary: "Time/space complexity, sliding window, hash maps, graphs, and dynamic programming.",
    revisionNotes: [
      "State Big-O time and space complexity before coding; trade O(n) space for O(n) time when justified.",
      "Verify edge cases: empty input, duplicates, integer overflow, and disconnected components."
    ],
    fixedMcqs: [
      {
        question_text: "Which technique typically reduces a nested O(n^2) subarray/pair scan to O(n)?",
        options: ["Hash map or sliding window", "Bubble sort", "Triple recursion", "Linear scan per query"],
        correct_answer: "Hash map or sliding window",
        explanation: "Tracking seen complements or maintaining a monotonic window avoids redundant inner loops."
      }
    ]
  },
  {
    id: "sih-sys-dbms",
    skill: "Architecture & Data",
    title: "System Design, OS & DBMS Fundamentals",
    duration: "3h 30m",
    provider: "Gyana Saarthi · SIH PS-101 Additive",
    category: "Computer Science & DSA",
    scope: "additive_extension",
    target: 85,
    initialMastery: 39,
    keywords: ["system design", "indexing", "acid", "transactions", "caching"],
    banner: "banner-2",
    summary: "ACID transactions, B-tree indexing, RAG pipelines, rate limiting, and audit logging.",
    revisionNotes: [
      "Separate transactional OLTP tables from analytical/vector retrieval indexes.",
      "Keep LLM API keys server-side and enforce schema validation on generated MCQs."
    ],
    fixedMcqs: [
      {
        question_text: "Why should MCQ generation responses be schema-validated on the backend?",
        options: ["To guarantee required fields, option counts, and citations before rendering", "To disable HTTPS", "To remove explanations", "To bypass authentication"],
        correct_answer: "To guarantee required fields, option counts, and citations before rendering",
        explanation: "Strict schemas prevent malformed UI states and surface missing source citations."
      }
    ]
  },
  {
    id: "mospi-nas-cpi",
    skill: "Official Statistics",
    title: "National Accounts, CPI & Survey Sampling",
    duration: "3h 00m",
    provider: "MoSPI Reference · OSS Track",
    igotUrl: "https://igotkarmayogi.gov.in/",
    category: "Official Statistics",
    scope: "oss_igot",
    target: 85,
    initialMastery: 45,
    keywords: ["mospi", "gdp", "cpi", "wpi", "plfs", "sampling"],
    banner: "banner-3",
    summary: "Base-year revisions, deflation vs inflation indices, stratified sampling, and metadata.",
    revisionNotes: [
      "Always report coverage, sampling frame, and revision status alongside headline indicators.",
      "Distinguish provisional estimates from final audited series in policy notes."
    ],
    fixedMcqs: [
      {
        question_text: "What should accompany a provisional statistical release in official briefings?",
        options: ["Coverage, methodology/revision status, and caveats", "Only a single headline percentage", "Unverified social media reactions", "Raw PII microdata"],
        correct_answer: "Coverage, methodology/revision status, and caveats",
        explanation: "Transparent metadata prevents misinterpretation of preliminary figures."
      }
    ]
  }
];

window.SIH_SCOPE_FILTER = window.SIH_SCOPE_FILTER || "all";
window.setSihScopeFilter = function (scope) {
  window.SIH_SCOPE_FILTER = scope;
  if (typeof renderLearningPath === "function") renderLearningPath();
};

