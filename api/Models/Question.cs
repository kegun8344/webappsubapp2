using System.ComponentModel.DataAnnotations;

namespace api.Models
{
    // Represents a single question that belongs to a quiz
    public class Question
    {
        public int Id { get; set; }

        [Required]
        [StringLength(500)] // Cap question text at 500 characters
        public string Text { get; set; } = string.Empty;

        // Optional text shown above the question, e.g. a scenario, code example or explanation (same as Subapp 1)
        [StringLength(1000)]
        public string? Context { get; set; }

        public int QuizId { get; set; } // Foreign key to parent Quiz

        public Quiz Quiz { get; set; } = null!;

        // One-to-many: answer options belonging to this question
        public List<AnswerOption> AnswerOptions { get; set; } = new();

        // Multiple choice or memory. Decides which of the lists is used.
        public QuestionType Type { get; set; } = QuestionType.MultipleChoice;

        // One-to-many: term/description pairs, only used by memory questions
        public List<MemoryPair> MemoryPairs { get; set; } = new();
    }
}