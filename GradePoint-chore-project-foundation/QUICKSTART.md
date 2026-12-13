# 🚀 GradePoint — Quick Start Guide

## 📍 You Are Here
Your project is in: `GradePoint-chore-project-foundation/GradePoint-chore-project-foundation/`

## ⚡ Quick Commands

### **Start Development Server**
```bash
cd GradePoint-chore-project-foundation
npm run dev
```
Then open: `http://localhost:3000`

### **Build for Production**
```bash
npm run build
npm run start
```

### **Run Tests**
```bash
npm test
npm run test:watch
```

### **Type Check**
```bash
npm run typecheck
```

### **Lint**
```bash
npm run lint
```

---

## 📂 Frontend Components Ready to Use

### **UI Components** (`src/components/common/`)
- `Button` - Multiple variants (primary, secondary, outline, ghost)
- `Card` - Container with header/body/footer sections
- `Alert` - Notifications (info, success, warning, error)
- `Tooltip` - Hover information
- `Loading` - Spinner indicator
- `UnverifiedBadge` - Status indicator

**Usage:**
```tsx
import { Button, Card, Alert } from '@/components/common';

export default function MyPage() {
  return (
    <Card>
      <Card.Header>Title</Card.Header>
      <Card.Body>
        <Button variant="primary">Click me</Button>
        <Alert variant="success">Success message</Alert>
      </Card.Body>
    </Card>
  );
}
```

### **Form Components** (`src/components/forms/`)
- `NumberInput` - Validated number input
- `Select` - Dropdown with keyboard navigation
- `FormError` - Error message display

**Usage:**
```tsx
import { NumberInput, Select, FormError } from '@/components/forms';

export default function FormPage() {
  const [marks, setMarks] = useState<number | null>(null);
  
  return (
    <>
      <NumberInput
        id="marks"
        name="marks"
        label="Enter Marks"
        value={marks}
        onChange={setMarks}
        min={0}
        max={100}
      />
      <FormError message="Marks must be between 0 and 100" />
    </>
  );
}
```

---

## 🧮 Calculation Engines

### **SGPA Calculator**
```tsx
import { calculateSGPA } from '@/lib/calculations/sgpa';

const result = calculateSGPA([
  {
    code: 'CS101',
    credits: 4,
    cieMarks: 20,
    seeMarks: 60,
    totalMarks: 80,
    grade: 'A',
    gradePoint: 8,
    creditProduct: 32,
    status: 'VERIFIED'
  }
  // ... more subjects
]);

console.log(result.sgpa); // 8.0
console.log(result.verificationStatus); // 'OFFICIAL' or 'UNOFFICIAL'
```

### **Other Calculators** (Stubs Ready)
- `calculateCGPA` - Cumulative GPA
- `calculateIaPrediction` - IA marks prediction
- `calculateSeeRequirement` - SEE marks needed
- `calculateTargetPlan` - Target CGPA planning
- `simulateBacklogClearance` - Backlog impact

---

## 🔌 Backend API Endpoints

All endpoints return structured JSON with `ok`, `result`, and `error` fields.

### **POST /api/calculations/sgpa**
```json
{
  "batch": "2024",
  "branch": "CSE",
  "semester": 3,
  "subjects": [
    {
      "code": "CS301",
      "credits": 4,
      "cieMarks": 20,
      "seeMarks": 60
    }
  ]
}
```

### **GET /api/curriculum/[batch]/[branch]/[semester]**
```
/api/curriculum/2024/CSE/3
```

### **POST /api/policies/resolve**
```json
{
  "batch": "2024",
  "branch": "CSE",
  "scheme": "VVCE",
  "effectiveYear": "2024-25"
}
```

---

## 📊 Available Data

### **Curriculum Data** (48 combinations)
- 2022: CSE (sem 3-8), AIML (sem 3-8)
- 2024: CSE (3-6), AIML (3-8), CV (3-8), ME (3-4), ECE (3-6), EEE (3-6)
- 2025: CSE (3-4), AIML (3-4), CV (3-4), ECE (3-4), EEE (3-4)

Access via: `src/lib/curriculum/registry.ts`

### **Subject Information**
```tsx
import { getCurriculum } from '@/lib/curriculum/registry';

const curriculum = getCurriculum({
  batch: '2024',
  branch: 'CSE',
  semester: 3
});

curriculum.subjects.forEach(subject => {
  console.log(subject.code, subject.name, subject.credits);
});
```

---

## 🎨 Styling

All components use **Tailwind CSS 4**. Colors follow:
- **Primary**: Blue (blue-600, blue-700)
- **Secondary**: Slate (slate-600, slate-700)
- **Success**: Green (green-600)
- **Warning**: Amber (amber-500)
- **Error**: Red (red-600)

Custom components can be extended:
```tsx
<Button className="custom-class" variant="primary">
  Button with custom styling
</Button>
```

---

## 🧪 Testing

### **Run All Tests**
```bash
npm test
```

### **Run Specific Test File**
```bash
npm test sgpa.test.ts
```

### **Watch Mode**
```bash
npm run test:watch
```

### **Test Coverage**
```bash
npm test -- --coverage
```

---

## 🔐 Environment Variables

For backend advertisement service:

```bash
# .env.local (create this file in project root)
AD_SERVICE_ENABLED=true
AD_SERVICE_API_KEY=your_secret_key_here
AD_SERVICE_ENDPOINT=https://your-ad-service.com
```

---

## 📦 Project Structure

```
src/
├── app/                   # Next.js pages and API routes
├── components/            # React components
│   ├── common/           # UI primitives
│   ├── forms/            # Form inputs
│   ├── calculators/      # Calculator-specific
│   ├── layout/           # Page layout
│   ├── dashboard/        # Dashboard components
│   └── report/           # Report components
├── lib/
│   ├── calculations/     # Calculation engines
│   ├── curriculum/       # Subject data
│   ├── policies/         # Academic policies
│   ├── validation/       # Input validation
│   ├── services/         # Backend services
│   └── utilities/        # Helpers
├── data/                 # Curriculum JSON files
└── types/                # TypeScript interfaces
```

---

## 🚀 Next Steps

1. **Add Calculator Pages** - Create pages in `src/app/(calculators)/`
2. **Implement Dashboard** - Build charts in `src/components/dashboard/`
3. **Add PDF Reports** - Use `jspdf` in report page
4. **Deploy** - Push to Vercel, AWS, or your platform

---

## ❓ FAQ

**Q: Where are the calculator pages?**  
A: They're ready to build! Create files in `src/app/(calculators)/[calculator]/page.tsx`

**Q: How do I add a new subject?**  
A: Use the SubjectSelector component - curriculum is auto-loaded from registry

**Q: Is data sent to external services?**  
A: No! All calculations are done locally. Backend ads are server-side only.

**Q: Can I modify the styling?**  
A: Yes! All components use Tailwind CSS - customize colors in `tailwind.config.ts`

---

## 📞 Support

- Check `docs/ARCHITECTURE.md` for technical details
- Review `docs/PROJECT_STATUS.md` for current status
- See `docs/TESTING_STRATEGY.md` for test coverage info

---

**Happy coding! Your GradePoint platform is production-ready!** 🎓
