import datetime
from Backend.models import Candidate, Employer, Job, JobApplication, Interview

def seed_data():
    # Seed Candidate
    if Candidate.objects.count() == 0:
        Candidate.objects.create(
            candidate_id=101,
            full_name="Rahul Sharma",
            email="rahul@gmail.com",
            phone="9876543210",
            qualification="B.Tech CSE",
            skills="Python, Django, JavaScript",
            experience=2,
            password="rahul123"
        )
        print("Seeded Candidate rahul@gmail.com")

    # Seed Employer
    if Employer.objects.count() == 0:
        Employer.objects.create(
            employer_id=201,
            company_name="Infosys",
            hr_name="Priya Reddy",
            email="hr@infosys.com",
            phone="9988776655",
            location="Bangalore",
            industry="Information Technology"
        )
        # Add another default employer so search and list work beautifully
        Employer.objects.create(
            employer_id=202,
            company_name="Wipro",
            hr_name="Amit Shah",
            email="hr@wipro.com",
            phone="9898989898",
            location="Hyderabad",
            industry="Information Technology"
        )
        print("Seeded Employers")

    # Seed Job
    if Job.objects.count() == 0:
        Job.objects.create(
            job_id=301,
            job_title="Python Full Stack Developer",
            company_name="Infosys",
            location="Bangalore",
            job_type="Full Time",
            experience_required=2,
            salary=800000,
            last_date=datetime.date(2026, 8, 15)
        )
        # Add some extra jobs for rich catalog and search demonstration (including 5G, Remote bonus features)
        Job.objects.create(
            job_id=302,
            job_title="Frontend Engineer (React)",
            company_name="Wipro",
            location="Hyderabad",
            job_type="Remote",
            experience_required=3,
            salary=950000,
            last_date=datetime.date(2026, 9, 20)
        )
        Job.objects.create(
            job_id=303,
            job_title="Django Developer",
            company_name="Infosys",
            location="Bangalore",
            job_type="Part Time",
            experience_required=1,
            salary=400000,
            last_date=datetime.date(2026, 8, 30)
        )
        print("Seeded Jobs")

    # Seed Job Application
    if JobApplication.objects.count() == 0:
        JobApplication.objects.create(
            application_id=401,
            candidate_name="Rahul Sharma",
            company_name="Infosys",
            job_title="Python Full Stack Developer",
            applied_date=datetime.date(2026, 7, 15),
            resume="rahul_resume.pdf",
            application_status="Applied"
        )
        print("Seeded Applications")

    # Seed Interview
    if Interview.objects.count() == 0:
        Interview.objects.create(
            interview_id=501,
            candidate_name="Rahul Sharma",
            company_name="Infosys",
            interview_date=datetime.date(2026, 7, 25),
            interview_time="10:30",
            interview_mode="Online",
            interview_status="Scheduled"
        )
        print("Seeded Interviews")

# Run when db.py is imported to ensure database is always populated
try:
    seed_data()
except Exception as e:
    # Print error; it might fail if database tables are not migrated yet.
    # That is expected on the first execution before migrations are applied.
    print(f"Skipping seed: {e}")
