from backend.app.services.generator import generate_mcqs_from_text

OSTAT_MODULES = {
    "mospi_nso": {
        "title": "MoSPI & National Statistical Office (NSO)",
        "category": "Institutional Framework",
        "summary": (
            "The Ministry of Statistics and Programme Implementation (MoSPI) is the nodal agency for "
            "planned development of the statistical system in India. In 2019, the Central Statistics Office (CSO) "
            "and the National Sample Survey Office (NSSO) were merged to form the National Statistical Office (NSO), "
            "headed by the Chief Statistician of India (CSI). The National Statistical Commission (NSC), established "
            "on the recommendation of the Rangarajan Commission, serves as an autonomous advisory body to set statistical standards."
        ),
    },
    "gdp_national_accounts": {
        "title": "GDP & National Accounts Statistics (NAS)",
        "category": "Macroeconomic Indicators",
        "summary": (
            "National Accounts Statistics in India are compiled by the National Accounts Division (NAD) of NSO. "
            "India measures economic output using Gross Value Added (GVA) at basic prices across sectors, and "
            "Gross Domestic Product (GDP) at market prices (GVA at basic prices + Product Taxes - Product Subsidies). "
            "Estimates are released quarterly and annually at both Constant Prices (real GDP) and Current Prices (nominal GDP), "
            "using supply-side and expenditure-side approaches."
        ),
    },
    "cpi_inflation": {
        "title": "Consumer Price Index (CPI) & Inflation",
        "category": "Price Statistics",
        "summary": (
            "The Consumer Price Index (CPI) measures retail inflation across Rural, Urban, and Combined sectors in India, "
            "compiled monthly by NSO (MoSPI) with 2012=100 as the base year. CPI tracks price changes in a fixed basket "
            "of goods and services weighted heavily toward Food and Beverages, Housing, Fuel and Light, and Miscellaneous services. "
            "The Monetary Policy Committee (MPC) of the Reserve Bank of India uses CPI (Combined) headline inflation as its primary nominal anchor."
        ),
    },
    "plfs_employment": {
        "title": "Periodic Labour Force Survey (PLFS)",
        "category": "Labour & Employment",
        "summary": (
            "Launched by NSO in 2017, the Periodic Labour Force Survey (PLFS) estimates key employment and unemployment indicators "
            "in India. It provides quarterly estimates for urban areas under the Current Weekly Status (CWS) and annual estimates "
            "for both rural and urban areas under Usual Status (ps+ss) and CWS. Key metrics include Labour Force Participation Rate (LFPR), "
            "Worker Population Ratio (WPR), and Unemployment Rate (UR)."
        ),
    },
    "census_vital_stats": {
        "title": "Census of India & Civil Registration System",
        "category": "Demographic Statistics",
        "summary": (
            "The decennial Census of India is conducted by the Office of the Registrar General and Census Commissioner, India (ORGI) "
            "under the Ministry of Home Affairs, governed by the Census Act of 1948. Alongside the Census, ORGI operates the "
            "Sample Registration System (SRS) to provide reliable annual estimates of birth rates, death rates, and Infant Mortality Rate (IMR), "
            "and oversees the Civil Registration System (CRS) under the Registration of Births and Deaths Act, 1969."
        ),
    },
}

def generate_module_mcqs(module_key: str, num_questions: int = 5, difficulty: str = "medium") -> list[dict]:
    if module_key not in OSTAT_MODULES:
        raise ValueError(f"Unknown module key: {module_key}")

    mod = OSTAT_MODULES[module_key]
    rich_context = (
        f"Topic: {mod['title']} ({mod['category']})\n"
        f"Core Reference Note:\n{mod['summary']}\n\n"
        f"Instruction: Expand beyond the brief summary using accurate, official facts about India's Official Statistical System "
        f"({mod['title']}) including methodologies, base years, nodal divisions, survey schedules, and institutional roles."
    )
    return generate_mcqs_from_text(text=rich_context, num_questions=num_questions, difficulty=difficulty)
