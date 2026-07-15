import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from Backend.models import Candidate, Employer, Job, JobApplication, Interview

def make_response(data, status=200):
    response = JsonResponse(data, status=status, safe=False)
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

# Helper to check options requests
def handle_options(request):
    if request.method == 'OPTIONS':
        return make_response({"message": "preflight OK"})
    return None

# ================= CANDIDATES VIEWS =================

@csrf_exempt
def get_candidates(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    candidates = Candidate.objects.all().order_by('candidate_id')
    return make_response([c.to_dict() for c in candidates])

@csrf_exempt
def add_candidate(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            # Basic validation
            if not data.get('email') or not data.get('full_name'):
                return make_response({"error": "Full Name and Email are required"}, status=400)
            
            candidate = Candidate.objects.create(
                full_name=data.get('full_name'),
                email=data.get('email'),
                phone=data.get('phone', ''),
                qualification=data.get('qualification', ''),
                skills=data.get('skills', ''),
                experience=int(data.get('experience', 0)),
                password=data.get('password', 'password123')
            )
            return make_response(candidate.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_candidate(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            candidate = Candidate.objects.get(pk=pk)
            data = json.loads(request.body)
            candidate.full_name = data.get('full_name', candidate.full_name)
            candidate.email = data.get('email', candidate.email)
            candidate.phone = data.get('phone', candidate.phone)
            candidate.qualification = data.get('qualification', candidate.qualification)
            candidate.skills = data.get('skills', candidate.skills)
            candidate.experience = int(data.get('experience', candidate.experience))
            candidate.password = data.get('password', candidate.password)
            candidate.save()
            return make_response(candidate.to_dict())
        except Candidate.DoesNotExist:
            return make_response({"error": "Candidate not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_candidate(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            candidate = Candidate.objects.get(pk=pk)
            candidate.delete()
            return make_response({"message": f"Candidate {pk} deleted successfully"})
        except Candidate.DoesNotExist:
            return make_response({"error": "Candidate not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= EMPLOYERS VIEWS =================

@csrf_exempt
def get_employers(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    employers = Employer.objects.all().order_by('employer_id')
    return make_response([e.to_dict() for e in employers])

@csrf_exempt
def add_employer(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('company_name') or not data.get('email'):
                return make_response({"error": "Company Name and Email are required"}, status=400)
                
            employer = Employer.objects.create(
                company_name=data.get('company_name'),
                hr_name=data.get('hr_name', ''),
                email=data.get('email'),
                phone=data.get('phone', ''),
                location=data.get('location', ''),
                industry=data.get('industry', '')
            )
            return make_response(employer.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_employer(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            employer = Employer.objects.get(pk=pk)
            data = json.loads(request.body)
            employer.company_name = data.get('company_name', employer.company_name)
            employer.hr_name = data.get('hr_name', employer.hr_name)
            employer.email = data.get('email', employer.email)
            employer.phone = data.get('phone', employer.phone)
            employer.location = data.get('location', employer.location)
            employer.industry = data.get('industry', employer.industry)
            employer.save()
            return make_response(employer.to_dict())
        except Employer.DoesNotExist:
            return make_response({"error": "Employer not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_employer(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            employer = Employer.objects.get(pk=pk)
            employer.delete()
            return make_response({"message": f"Employer {pk} deleted successfully"})
        except Employer.DoesNotExist:
            return make_response({"error": "Employer not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= JOBS VIEWS =================

@csrf_exempt
def get_jobs(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    jobs = Job.objects.all().order_by('job_id')
    return make_response([j.to_dict() for j in jobs])

@csrf_exempt
def add_job(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('job_title') or not data.get('company_name'):
                return make_response({"error": "Job Title and Company Name are required"}, status=400)
                
            job = Job.objects.create(
                job_title=data.get('job_title'),
                company_name=data.get('company_name'),
                location=data.get('location', ''),
                job_type=data.get('job_type', 'Full Time'),
                experience_required=int(data.get('experience_required', 0)),
                salary=int(data.get('salary', 0)),
                last_date=data.get('last_date')  # YYYY-MM-DD
            )
            return make_response(job.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_job(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            job = Job.objects.get(pk=pk)
            data = json.loads(request.body)
            job.job_title = data.get('job_title', job.job_title)
            job.company_name = data.get('company_name', job.company_name)
            job.location = data.get('location', job.location)
            job.job_type = data.get('job_type', job.job_type)
            job.experience_required = int(data.get('experience_required', job.experience_required))
            job.salary = int(data.get('salary', job.salary))
            job.last_date = data.get('last_date', job.last_date)
            job.save()
            return make_response(job.to_dict())
        except Job.DoesNotExist:
            return make_response({"error": "Job not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_job(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            job = Job.objects.get(pk=pk)
            job.delete()
            return make_response({"message": f"Job {pk} deleted successfully"})
        except Job.DoesNotExist:
            return make_response({"error": "Job not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= APPLICATIONS VIEWS =================

@csrf_exempt
def get_applications(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    applications = JobApplication.objects.all().order_by('application_id')
    return make_response([a.to_dict() for a in applications])

@csrf_exempt
def add_application(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('candidate_name') or not data.get('company_name'):
                return make_response({"error": "Candidate Name and Company Name are required"}, status=400)
                
            application = JobApplication.objects.create(
                candidate_name=data.get('candidate_name'),
                company_name=data.get('company_name'),
                job_title=data.get('job_title'),
                resume=data.get('resume', ''),
                application_status=data.get('application_status', 'Applied')
            )
            return make_response(application.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_application(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            application = JobApplication.objects.get(pk=pk)
            data = json.loads(request.body)
            application.candidate_name = data.get('candidate_name', application.candidate_name)
            application.company_name = data.get('company_name', application.company_name)
            application.job_title = data.get('job_title', application.job_title)
            application.resume = data.get('resume', application.resume)
            application.application_status = data.get('application_status', application.application_status)
            application.save()
            return make_response(application.to_dict())
        except JobApplication.DoesNotExist:
            return make_response({"error": "Application not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_application(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            application = JobApplication.objects.get(pk=pk)
            application.delete()
            return make_response({"message": f"Application {pk} deleted successfully"})
        except JobApplication.DoesNotExist:
            return make_response({"error": "Application not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= INTERVIEWS VIEWS =================

@csrf_exempt
def get_interviews(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    interviews = Interview.objects.all().order_by('interview_id')
    return make_response([i.to_dict() for i in interviews])

@csrf_exempt
def add_interview(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('candidate_name') or not data.get('company_name'):
                return make_response({"error": "Candidate Name and Company Name are required"}, status=400)
                
            interview = Interview.objects.create(
                candidate_name=data.get('candidate_name'),
                company_name=data.get('company_name'),
                interview_date=data.get('interview_date'),
                interview_time=data.get('interview_time', '10:00'),
                interview_mode=data.get('interview_mode', 'Online'),
                interview_status=data.get('interview_status', 'Scheduled')
            )
            return make_response(interview.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_interview(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            interview = Interview.objects.get(pk=pk)
            data = json.loads(request.body)
            interview.candidate_name = data.get('candidate_name', interview.candidate_name)
            interview.company_name = data.get('company_name', interview.company_name)
            interview.interview_date = data.get('interview_date', interview.interview_date)
            interview.interview_time = data.get('interview_time', interview.interview_time)
            interview.interview_mode = data.get('interview_mode', interview.interview_mode)
            interview.interview_status = data.get('interview_status', interview.interview_status)
            interview.save()
            return make_response(interview.to_dict())
        except Interview.DoesNotExist:
            return make_response({"error": "Interview not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_interview(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            interview = Interview.objects.get(pk=pk)
            interview.delete()
            return make_response({"message": f"Interview {pk} deleted successfully"})
        except Interview.DoesNotExist:
            return make_response({"error": "Interview not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)
