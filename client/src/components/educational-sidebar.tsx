import { useQuery } from "@tanstack/react-query";

interface EducationalTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
  quickQuestion: string;
}

interface GangaFact {
  label: string;
  value: string;
  color: string;
}

interface EducationalSidebarProps {
  onQuickQuestion: (question: string) => void;
}

export function EducationalSidebar({ onQuickQuestion }: EducationalSidebarProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['/api/educational/topics'],
  });

  if (isLoading) {
    return (
      <div className="hidden lg:flex lg:w-80 bg-card border-r border-border flex-col">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  const topics: EducationalTopic[] = (data as any)?.topics || [];
  const gangaFacts: GangaFact[] = (data as any)?.gangaFacts || [];

  return (
    <div className="hidden lg:flex lg:w-80 bg-card border-r border-border flex-col" data-testid="educational-sidebar">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-ganga-blue to-ganga-green rounded-full flex items-center justify-center">
            <i className="fas fa-water text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">Namami Gange</h1>
            <p className="text-sm text-muted-foreground">River Conservation Mission</p>
          </div>
        </div>
        <div className="river-wave h-1 w-full rounded-full"></div>
      </div>

      {/* Educational Resources */}
      <div className="flex-1 p-6 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4 text-foreground">Learn About Ganga</h2>
        
        <div className="space-y-4">
          {topics.map((topic) => (
            <div 
              key={topic.id}
              className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onQuickQuestion(topic.quickQuestion)}
              data-testid={`topic-${topic.id}`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <i className={`${topic.icon} text-ganga-blue`}></i>
                <h3 className="font-medium text-foreground">{topic.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{topic.description}</p>
            </div>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Ganga Facts</h3>
          <div className="space-y-3">
            {gangaFacts.map((fact, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
                data-testid={`fact-${fact.label.toLowerCase().replace(' ', '-')}`}
              >
                <span className="text-sm font-medium">{fact.label}</span>
                <span className={`text-sm font-bold text-${fact.color}`}>{fact.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
