Kaizen RolePlay status fix 1.0.4
Upload/replace these two files in the repository root:
- index.html
- server-status.js (new file; this was missing from the previous ZIP)
The script queries 5.42.217.107:6313 using the existing SA-MP status API.
If the API itself is unreachable or blocks browser requests, the page will show 'عدم دریافت اطلاعات';
it will not fabricate an online player count.
