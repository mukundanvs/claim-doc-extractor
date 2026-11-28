from app.extractor import extract_key_values, parse_fields


def test_parse_fields_finds_values():
    text = """
    Claim Number: CLM-20481
    Policy No: POL-99812
    Date: 12/11/2026
    Total Amount: Rs. 45,000.50
    """
    fields = parse_fields(text)
    assert fields["claim_number"] == "CLM-20481"
    assert fields["policy_number"] == "POL-99812"
    assert fields["date"] == "12/11/2026"
    assert fields["amount"] == "45,000.50"


def test_parse_fields_missing_returns_none():
    fields = parse_fields("nothing useful here")
    assert all(value is None for value in fields.values())


def test_synonym_fallback():
    text = "Reference No: NOC-5521\nDate of Issue: 01/10/2026\nVehicle No: KL-01-AB-1234"
    fields = parse_fields(text)
    assert fields["claim_number"] == "NOC-5521"
    assert fields["date"] == "01/10/2026"


def test_key_values_captures_everything():
    pairs = extract_key_values("Vehicle No: KL-01-AB-1234\nOwner: Test User")
    assert pairs == {"vehicle no": "KL-01-AB-1234", "owner": "Test User"}