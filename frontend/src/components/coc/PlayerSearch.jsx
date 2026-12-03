import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function PlayerSearch({ playerTag, setPlayerTag, loading, onSearch }) {
  return (
    <form onSubmit={onSearch} className="flex flex-col gap-3 sm:flex-row">
      <Input
        value={playerTag}
        onChange={(event) => setPlayerTag(event.target.value)}
        placeholder="Enter player tag, e.g. #PRLJ08UUC"
        disabled={loading}
      />

      <Button type="submit" disabled={loading}>
        {loading ? "Searching..." : "Search"}
      </Button>
    </form>
  );
}

export default PlayerSearch;
