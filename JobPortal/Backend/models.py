from django.db import models

class Candidate(models.Model):
    candidate_id = models.IntegerField(primary_key=True, editable=False)
    full_name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    qualification = models.CharField(max_length=255)
    skills = models.TextField()  # Comma separated
    experience = models.IntegerField()  # In years
    password = models.CharField(max_length=255)

    def save(self, *args, **kwargs):
        if not self.candidate_id:
            max_id = Candidate.objects.all().aggregate(models.Max('candidate_id'))['candidate_id__max']
            self.candidate_id = max_id + 1 if max_id else 101
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "candidate_id": self.candidate_id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "qualification": self.qualification,
            "skills": self.skills,
            "experience": self.experience,
            "password": self.password,
        }


class Employer(models.Model):
    employer_id = models.IntegerField(primary_key=True, editable=False)
    company_name = models.CharField(max_length=255, unique=True)
    hr_name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    location = models.CharField(max_length=255)
    industry = models.CharField(max_length=255)

    def save(self, *args, **kwargs):
        if not self.employer_id:
            max_id = Employer.objects.all().aggregate(models.Max('employer_id'))['employer_id__max']
            self.employer_id = max_id + 1 if max_id else 201
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "employer_id": self.employer_id,
            "company_name": self.company_name,
            "hr_name": self.hr_name,
            "email": self.email,
            "phone": self.phone,
            "location": self.location,
            "industry": self.industry,
        }


class Job(models.Model):
    job_id = models.IntegerField(primary_key=True, editable=False)
    job_title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    job_type = models.CharField(max_length=50)  # Full Time, Part Time, Internship, Remote
    experience_required = models.IntegerField()  # In years
    salary = models.IntegerField()
    last_date = models.DateField()

    def save(self, *args, **kwargs):
        if not self.job_id:
            max_id = Job.objects.all().aggregate(models.Max('job_id'))['job_id__max']
            self.job_id = max_id + 1 if max_id else 301
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "job_id": self.job_id,
            "job_title": self.job_title,
            "company_name": self.company_name,
            "location": self.location,
            "job_type": self.job_type,
            "experience_required": self.experience_required,
            "salary": self.salary,
            "last_date": str(self.last_date),
        }


class JobApplication(models.Model):
    application_id = models.IntegerField(primary_key=True, editable=False)
    candidate_name = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255)
    job_title = models.CharField(max_length=255)
    applied_date = models.DateField(auto_now_add=True)
    resume = models.TextField()  # Can hold base64 data, text, or file names
    application_status = models.CharField(max_length=100, default='Applied')  # Applied, Shortlisted, Interview Scheduled, Selected, Rejected

    def save(self, *args, **kwargs):
        if not self.application_id:
            max_id = JobApplication.objects.all().aggregate(models.Max('application_id'))['application_id__max']
            self.application_id = max_id + 1 if max_id else 401
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "application_id": self.application_id,
            "candidate_name": self.candidate_name,
            "company_name": self.company_name,
            "job_title": self.job_title,
            "applied_date": str(self.applied_date),
            "resume": self.resume,
            "application_status": self.application_status,
        }


class Interview(models.Model):
    interview_id = models.IntegerField(primary_key=True, editable=False)
    candidate_name = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255)
    interview_date = models.DateField()
    interview_time = models.CharField(max_length=10)  # HH:MM format
    interview_mode = models.CharField(max_length=50)  # Online, Offline
    interview_status = models.CharField(max_length=100, default='Scheduled')  # Scheduled, Completed, Selected, Rejected

    def save(self, *args, **kwargs):
        if not self.interview_id:
            max_id = Interview.objects.all().aggregate(models.Max('interview_id'))['interview_id__max']
            self.interview_id = max_id + 1 if max_id else 501
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "interview_id": self.interview_id,
            "candidate_name": self.candidate_name,
            "company_name": self.company_name,
            "interview_date": str(self.interview_date),
            "interview_time": self.interview_time,
            "interview_mode": self.interview_mode,
            "interview_status": self.interview_status,
        }
