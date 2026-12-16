#include <algorithm>
#include <cstdint>
#include <iostream>
#include <limits>
#include <string>
#include <vector>

struct Segment {
  std::uint64_t first;
  std::uint64_t last;
  std::string endpoint;
};

struct Result {
  bool valid = true;
  bool overlap = false;
  bool gap = false;
  bool mixed_provenance = false;
};

Result Analyze(std::vector<Segment> segments) {
  Result r;
  for (const auto& s : segments) {
    if (s.first > s.last || s.endpoint.empty()) r.valid = false;
  }
  if (!r.valid) return r;
  std::sort(segments.begin(), segments.end(),
            [](const Segment& a, const Segment& b) {
              return a.first < b.first;
            });
  for (std::size_t i = 1; i < segments.size(); ++i) {
    const auto& prev = segments[i - 1];
    const auto& cur = segments[i];
    if (cur.first <= prev.last) r.overlap = true;
    // Avoid prev.last + 1 overflow.
    else if (prev.last != std::numeric_limits<std::uint64_t>::max() &&
             cur.first > prev.last + 1) r.gap = true;
  }
  for (std::size_t i = 1; i < segments.size(); ++i)
    if (segments[i].endpoint != segments[0].endpoint)
      r.mixed_provenance = true;
  return r;
}

int main() {
  const std::vector<std::pair<std::string, std::vector<Segment>>> cases = {
    {"adjacent-mixed", {{40,49,"E0_PUBLIC"},{30,39,"E1_LOCAL"}}},
    {"overlap", {{30,42,"E1_LOCAL"},{40,49,"E0_PUBLIC"}}},
    {"gap", {{0,9,"E0_PUBLIC"},{11,19,"E1_LOCAL"}}},
    {"same-endpoint", {{0,9,"E0_PUBLIC"},{10,19,"E0_PUBLIC"}}}
  };
  std::cout << "Browser X-Lab C++ range model (simulation only)\\n";
  for (const auto& test : cases) {
    const Result r = Analyze(test.second);
    std::cout << test.first
              << ": valid=" << r.valid
              << " overlap=" << r.overlap
              << " gap=" << r.gap
              << " mixed_provenance=" << r.mixed_provenance << '\n';
  }
  return 0;
}
