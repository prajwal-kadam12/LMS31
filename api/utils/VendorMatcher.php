<?php
/**
 * Vendor Matcher Utility
 */
class VendorMatcher {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function match($ocrData) {
        $gstin = $ocrData['gstin'];
        $name = $ocrData['vendor_name'];

        // 1. Exact GSTIN match
        if (!empty($gstin)) {
            $stmt = $this->db->prepare("SELECT * FROM vendors WHERE gst = ? LIMIT 1");
            $stmt->execute([$gstin]);
            $vendor = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($vendor) {
                return ['vendor' => $vendor, 'confidence' => 100, 'match_type' => 'gstin'];
            }
        }

        // 2. Fuzzy name match
        if (!empty($name)) {
            $stmt = $this->db->query("SELECT * FROM vendors");
            $bestMatch = null;
            $maxScore = 0;

            while ($vendor = $stmt->fetch(PDO::FETCH_ASSOC)) {
                similar_text(strtolower($name), strtolower($vendor['name']), $percent);
                if ($percent > $maxScore) {
                    $maxScore = $percent;
                    $bestMatch = $vendor;
                }
            }

            if ($maxScore > 85) {
                return ['vendor' => $bestMatch, 'confidence' => $maxScore, 'match_type' => 'name'];
            }
        }

        return ['vendor' => null, 'confidence' => 0, 'match_type' => 'none'];
    }
}
