// // 🔥 ADD YOUR GEMINI API KEY HERE 🔥
const GEMINI_API_KEY = "AIzaSyCZJfJhE6myk_9bzzzuTG7mRc99VcXTLsA";
class AIService {
    static async generatePitch(formData) {
        try {
            console.log('Generating pitch with data:', formData);
            
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const { industry, ideaDescription, tone } = formData;
            
            // Generate startup name based on idea
            const startupName = this.generateStartupName(ideaDescription, industry);
            
            // Generate tagline
            const tagline = this.generateTagline(ideaDescription, tone);
            
            // Generate elevator pitch
            const pitch = this.generateElevatorPitch(ideaDescription, industry, tone);
            
            // Generate problem statement
            const problem = this.generateProblemStatement(ideaDescription, industry);
            
            // Generate solution
            const solution = this.generateSolution(ideaDescription, industry);
            
            // Generate target audience
            const targetAudience = this.generateTargetAudience(ideaDescription, industry);
            
            // Generate landing page copy
            const landingCopy = this.generateLandingPageCopy(startupName, tagline, problem, solution, targetAudience, tone);
            
            const generatedPitch = {
                startupName,
                tagline,
                pitch,
                problem,
                solution,
                targetAudience,
                landingCopy,
                industry,
                ideaDescription,
                tone
            };
            
            console.log('Generated pitch:', generatedPitch);
            return generatedPitch;
            
        } catch (error) {
            console.error('Error generating pitch:', error);
            throw new Error('Failed to generate pitch. Please try again.');
        }
    }

    static generateStartupName(idea, industry) {
        const prefixes = ['Nexa', 'Inno', 'Smart', 'Quick', 'Meta', 'Synergy', 'Prime', 'Core', 'Vertex', 'Apex'];
        const suffixes = ['Tech', 'Labs', 'Solutions', 'Works', 'Hub', 'Studio', 'Group', 'Systems', 'Ventures', 'AI'];
        const industryWords = {
            technology: ['Tech', 'Digital', 'Cloud', 'Data', 'Code'],
            healthcare: ['Health', 'Care', 'Med', 'Well', 'Life'],
            education: ['Learn', 'Edu', 'Skill', 'Academy', 'Study'],
            finance: ['Fin', 'Wealth', 'Money', 'Capital', 'Trade'],
            ecommerce: ['Shop', 'Market', 'Store', 'Cart', 'Buy']
        };
        
        const industrySpecific = industryWords[industry] || ['Innovate', 'Create', 'Build'];
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        const industryWord = industrySpecific[Math.floor(Math.random() * industrySpecific.length)];
        
        return `${prefix}${industryWord} ${suffix}`;
    }

    static generateTagline(idea, tone) {
        const taglines = {
            professional: [
                "Revolutionizing the future of innovation",
                "Enterprise-grade solutions for modern challenges",
                "Driving digital transformation through cutting-edge technology"
            ],
            casual: [
                "Making life easier, one solution at a time",
                "Simple tools for complex problems",
                "Your friendly neighborhood innovation partner"
            ],
            enthusiastic: [
                "🚀 Transforming ideas into reality!",
                "💫 Amazing solutions for everyday challenges!",
                "🌟 Making the world better, one innovation at a time!"
            ]
        };
        
        const toneTaglines = taglines[tone] || taglines.professional;
        return toneTaglines[Math.floor(Math.random() * toneTaglines.length)];
    }

    static generateElevatorPitch(idea, industry, tone) {
        const pitches = {
            professional: `We provide innovative ${industry} solutions that address ${idea.toLowerCase()}. Our platform leverages cutting-edge technology to deliver measurable results and drive business growth through streamlined processes and data-driven insights.`,
            
            casual: `We're building something cool to help with ${idea.toLowerCase()}. Think of us as your go-to solution for making ${industry} stuff easier and more fun to work with. No complicated jargon, just straightforward tools that work.`,
            
            enthusiastic: `Get ready to be amazed! We're revolutionizing ${industry} with our incredible solution for ${idea.toLowerCase()}! 🎉 Imagine having superpowers to tackle this challenge - that's what we're delivering! Exciting times ahead!`
        };
        
        return pitches[tone] || pitches.professional;
    }

    static generateProblemStatement(idea, industry) {
        return `Businesses and individuals in the ${industry} sector struggle with ${idea.toLowerCase()}. Current solutions are often expensive, complex to implement, and fail to address the core challenges effectively. This leads to wasted resources, decreased productivity, and missed opportunities for growth and innovation in an increasingly competitive market.`;
    }

    static generateSolution(idea, industry) {
        return `Our platform provides a comprehensive solution that directly addresses ${idea.toLowerCase()}. Through intelligent automation, user-friendly interfaces, and robust ${industry}-specific features, we eliminate the pain points associated with traditional approaches. Our solution delivers tangible benefits including cost reduction, efficiency improvements, and enhanced user satisfaction.`;
    }

    static generateTargetAudience(idea, industry) {
        const audiences = {
            technology: [
                "Tech startups and established IT companies looking to optimize their development processes",
                "Digital agencies and software development firms seeking innovative tools",
                "Enterprise IT departments aiming to improve operational efficiency"
            ],
            healthcare: [
                "Healthcare providers and medical institutions seeking better patient management",
                "Medical professionals looking for innovative diagnostic and treatment tools",
                "Healthcare startups focused on digital health solutions"
            ],
            education: [
                "Educational institutions and universities modernizing their learning platforms",
                "EdTech startups creating innovative learning experiences",
                "Corporate training departments and professional development organizations"
            ],
            finance: [
                "Financial institutions and banks seeking digital transformation",
                "FinTech startups developing next-generation financial services",
                "Investment firms and wealth management companies"
            ],
            ecommerce: [
                "Online retailers and e-commerce businesses optimizing their platforms",
                "Dropshipping companies and digital storefront owners",
                "Marketplace operators and retail technology providers"
            ]
        };
        
        const industryAudience = audiences[industry] || [
            "Businesses and organizations seeking innovative solutions",
            "Startups and entrepreneurs in various sectors",
            "Forward-thinking companies embracing digital transformation"
        ];
        
        return industryAudience[Math.floor(Math.random() * industryAudience.length)];
    }

    static generateLandingPageCopy(startupName, tagline, problem, solution, targetAudience, tone) {
        const tones = {
            professional: `
# Welcome to ${startupName}

## ${tagline}

### The Challenge
${problem}

### Our Innovative Solution
${solution}

### Who We Help
${targetAudience}

### Key Features
- **Cutting-Edge Technology**: Leveraging the latest advancements in our field
- **Proven Results**: Demonstrated success with measurable outcomes
- **Expert Support**: Dedicated team of industry professionals
- **Scalable Platform**: Grows with your business needs

### Ready to Transform Your Business?
Join hundreds of satisfied clients who have revolutionized their operations with ${startupName}. Schedule your personalized demo today and discover how we can drive your success.

[Get Started Now] • [Schedule Demo] • [Learn More]
            `,
            
            casual: `
# Hey there! Welcome to ${startupName} 👋

## ${tagline}

### The Problem We're Solving
${problem}

### How We Make Things Better
${solution}

### Perfect For
${targetAudience}

### What Makes Us Awesome
- ✨ Super easy to use - no technical skills needed
- 🚀 Gets you up and running in minutes, not months
- 💬 Friendly support that actually understands you
- 📈 Grows with you as your needs change

### Let's Get Started!
No complicated forms or sales calls. Just straightforward solutions that work. Try us out and see the difference!

[Try It Free] • [See How It Works] • [View Examples]
            `,
            
            enthusiastic: `
# 🎉 Welcome to ${startupName}! 🎉

## ${tagline}

### The BIG Problem We're Tackling!
${problem}

### Our AMAZING Solution! 🌟
${solution}

### Who LOVES Our Platform? 💖
${targetAudience}

### Why We're INCREDIBLE! 🚀
- ⚡ Lightning fast performance that will blow your mind!
- 🎨 Beautiful design that makes every interaction delightful!
- 🤝 Super-friendly support that feels like talking to a friend!
- 📊 Amazing results that will make you wonder how you ever lived without us!

### JOIN THE REVOLUTION! 🎊
Don't just take our word for it - experience the magic yourself! Get ready to be amazed by what we can do together!

[Start Free Trial] • [See Magic Happen] • [Join Now!]
            `
        };
        
        return tones[tone] || tones.professional;
    }

    // Fallback method in case of API integration
    static async generateWithAPI(formData) {
        // This would be your actual API call to OpenAI, Gemini, etc.
        // For now, we're using the simulated version above
        return this.generatePitch(formData);
    }
}

export { AIService };