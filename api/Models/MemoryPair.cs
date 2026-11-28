using System.ComponentModel.DataAnnotations;

namespace api.Models
{
    /*
     * One term and its description in a memory question.
     * Each pair becomes two cards on the board. Same as Subapp 1.
     */
    public class MemoryPair
    {
        public int Id { get; set; }

        [Required]
        [StringLength(60)] // Short, so it fits on a card
        public string Term { get; set; } = string.Empty;

        [Required]
        [StringLength(100)] // Short, so it fits on a card
        public string Description { get; set; } = string.Empty;

        public int QuestionId { get; set; } // Foreign key to parent Question

        public Question Question { get; set; } = null!;
    }
}