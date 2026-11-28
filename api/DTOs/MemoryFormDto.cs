using System.ComponentModel.DataAnnotations;

namespace api.DTOs
{
    /*
     * The body when adding or changing memory cards: an instruction and 2-8 term/description pairs.
     * Saved as one Question (Type = Memory) with one MemoryPair per pair. Same rules as Subapp 1.
     */
    public class MemoryFormDto
    {
        /* 2 to 8 pairs gives 4 to 16 cards, so the board is never bigger than 4 x 4 */
        public const int MinPairs = 2;
        public const int MaxPairs = 8;

        [Required(ErrorMessage = "Please write an instruction.")]
        [StringLength(500, MinimumLength = 1, ErrorMessage = "The instruction must be between 1 and 500 characters.")]
        public string Text { get; set; } = "Match each term with its description.";

        [Required]
        public List<MemoryPairInputDto> Pairs { get; set; } = new();
    }

    /* One term and description in the form */
    public class MemoryPairInputDto
    {
        [Required(ErrorMessage = "Write a term or remove this pair.")]
        [StringLength(60, MinimumLength = 1, ErrorMessage = "A term can be at most 60 characters.")]
        public string Term { get; set; } = string.Empty;

        [Required(ErrorMessage = "Write a description or remove this pair.")]
        [StringLength(100, MinimumLength = 1, ErrorMessage = "A description can be at most 100 characters.")]
        public string Description { get; set; } = string.Empty;
    }
}