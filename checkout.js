const countryCatalog = [
  { code: 'AF', name: 'Afghanistan', dialCode: '+93', minLength: 8, maxLength: 10, example: '712345678' },
  { code: 'AL', name: 'Albania', dialCode: '+355', minLength: 8, maxLength: 9, example: '682123456' },
  { code: 'DZ', name: 'Algeria', dialCode: '+213', minLength: 8, maxLength: 9, example: '551234567' },
  { code: 'AS', name: 'American Samoa', dialCode: '+1', minLength: 7, maxLength: 10, example: '6841234567' },
  { code: 'AD', name: 'Andorra', dialCode: '+376', minLength: 6, maxLength: 9, example: '312345' },
  { code: 'AO', name: 'Angola', dialCode: '+244', minLength: 9, maxLength: 10, example: '923123456' },
  { code: 'AI', name: 'Anguilla', dialCode: '+1', minLength: 7, maxLength: 10, example: '2641234567' },
  { code: 'AG', name: 'Antigua and Barbuda', dialCode: '+1', minLength: 7, maxLength: 10, example: '2681234567' },
  { code: 'AR', name: 'Argentina', dialCode: '+54', minLength: 6, maxLength: 12, example: '91123456789' },
  { code: 'AM', name: 'Armenia', dialCode: '+374', minLength: 8, maxLength: 10, example: '771234567' },
  { code: 'AW', name: 'Aruba', dialCode: '+297', minLength: 7, maxLength: 8, example: '5601234' },
  { code: 'AU', name: 'Australia', dialCode: '+61', minLength: 9, maxLength: 10, example: '412345678' },
  { code: 'AT', name: 'Austria', dialCode: '+43', minLength: 10, maxLength: 12, example: '650123456' },
  { code: 'AZ', name: 'Azerbaijan', dialCode: '+994', minLength: 8, maxLength: 10, example: '551234567' },
  { code: 'BS', name: 'Bahamas', dialCode: '+1', minLength: 7, maxLength: 10, example: '2421234567' },
  { code: 'BH', name: 'Bahrain', dialCode: '+973', minLength: 7, maxLength: 8, example: '36001234' },
  { code: 'BD', name: 'Bangladesh', dialCode: '+880', minLength: 10, maxLength: 11, example: '1712345678' },
  { code: 'BB', name: 'Barbados', dialCode: '+1', minLength: 7, maxLength: 10, example: '2461234567' },
  { code: 'BY', name: 'Belarus', dialCode: '+375', minLength: 9, maxLength: 10, example: '291234567' },
  { code: 'BE', name: 'Belgium', dialCode: '+32', minLength: 9, maxLength: 10, example: '470123456' },
  { code: 'BZ', name: 'Belize', dialCode: '+501', minLength: 7, maxLength: 8, example: '6012345' },
  { code: 'BJ', name: 'Benin', dialCode: '+229', minLength: 8, maxLength: 9, example: '97012345' },
  { code: 'BM', name: 'Bermuda', dialCode: '+1', minLength: 7, maxLength: 10, example: '4411234567' },
  { code: 'BT', name: 'Bhutan', dialCode: '+975', minLength: 7, maxLength: 8, example: '17612345' },
  { code: 'BO', name: 'Bolivia', dialCode: '+591', minLength: 8, maxLength: 9, example: '71234567' },
  { code: 'BA', name: 'Bosnia and Herzegovina', dialCode: '+387', minLength: 8, maxLength: 10, example: '61123456' },
  { code: 'BW', name: 'Botswana', dialCode: '+267', minLength: 7, maxLength: 8, example: '71234567' },
  { code: 'BR', name: 'Brazil', dialCode: '+55', minLength: 10, maxLength: 11, example: '11987654321' },
  { code: 'BN', name: 'Brunei', dialCode: '+673', minLength: 7, maxLength: 8, example: '7123456' },
  { code: 'BG', name: 'Bulgaria', dialCode: '+359', minLength: 8, maxLength: 10, example: '878123456' },
  { code: 'BF', name: 'Burkina Faso', dialCode: '+226', minLength: 8, maxLength: 9, example: '70123456' },
  { code: 'BI', name: 'Burundi', dialCode: '+257', minLength: 8, maxLength: 9, example: '77712345' },
  { code: 'KH', name: 'Cambodia', dialCode: '+855', minLength: 8, maxLength: 9, example: '77123456' },
  { code: 'CM', name: 'Cameroon', dialCode: '+237', minLength: 8, maxLength: 9, example: '670123456' },
  { code: 'CA', name: 'Canada', dialCode: '+1', minLength: 10, maxLength: 10, example: '5141234567' },
  { code: 'CV', name: 'Cape Verde', dialCode: '+238', minLength: 7, maxLength: 8, example: '9912345' },
  { code: 'KY', name: 'Cayman Islands', dialCode: '+1', minLength: 7, maxLength: 10, example: '3451234567' },
  { code: 'CF', name: 'Central African Republic', dialCode: '+236', minLength: 8, maxLength: 9, example: '75123456' },
  { code: 'TD', name: 'Chad', dialCode: '+235', minLength: 8, maxLength: 9, example: '63123456' },
  { code: 'CL', name: 'Chile', dialCode: '+56', minLength: 8, maxLength: 9, example: '912345678' },
  { code: 'CN', name: 'China', dialCode: '+86', minLength: 11, maxLength: 12, example: '13800138000' },
  { code: 'CX', name: 'Christmas Island', dialCode: '+61', minLength: 9, maxLength: 10, example: '412345678' },
  { code: 'CC', name: 'Cocos Islands', dialCode: '+61', minLength: 9, maxLength: 10, example: '412345678' },
  { code: 'CO', name: 'Colombia', dialCode: '+57', minLength: 10, maxLength: 11, example: '3001234567' },
  { code: 'KM', name: 'Comoros', dialCode: '+269', minLength: 7, maxLength: 8, example: '3212345' },
  { code: 'CG', name: 'Republic of the Congo', dialCode: '+242', minLength: 8, maxLength: 9, example: '06612345' },
  { code: 'CD', name: 'Democratic Republic of the Congo', dialCode: '+243', minLength: 9, maxLength: 10, example: '991234567' },
  { code: 'CK', name: 'Cook Islands', dialCode: '+682', minLength: 5, maxLength: 6, example: '21234' },
  { code: 'CR', name: 'Costa Rica', dialCode: '+506', minLength: 8, maxLength: 9, example: '83123456' },
  { code: 'CI', name: 'Côte d’Ivoire', dialCode: '+225', minLength: 8, maxLength: 9, example: '01234567' },
  { code: 'HR', name: 'Croatia', dialCode: '+385', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'CU', name: 'Cuba', dialCode: '+53', minLength: 8, maxLength: 9, example: '51234567' },
  { code: 'CY', name: 'Cyprus', dialCode: '+357', minLength: 8, maxLength: 9, example: '96123456' },
  { code: 'CZ', name: 'Czech Republic', dialCode: '+420', minLength: 9, maxLength: 10, example: '601234567' },
  { code: 'DK', name: 'Denmark', dialCode: '+45', minLength: 8, maxLength: 9, example: '20123456' },
  { code: 'DJ', name: 'Djibouti', dialCode: '+253', minLength: 8, maxLength: 9, example: '77123456' },
  { code: 'DM', name: 'Dominica', dialCode: '+1', minLength: 7, maxLength: 10, example: '7671234567' },
  { code: 'DO', name: 'Dominican Republic', dialCode: '+1', minLength: 10, maxLength: 10, example: '8091234567' },
  { code: 'EC', name: 'Ecuador', dialCode: '+593', minLength: 8, maxLength: 10, example: '991234567' },
  { code: 'EG', name: 'Egypt', dialCode: '+20', minLength: 10, maxLength: 11, example: '1001234567' },
  { code: 'SV', name: 'El Salvador', dialCode: '+503', minLength: 7, maxLength: 8, example: '70123456' },
  { code: 'GQ', name: 'Equatorial Guinea', dialCode: '+240', minLength: 9, maxLength: 10, example: '551234567' },
  { code: 'ER', name: 'Eritrea', dialCode: '+291', minLength: 7, maxLength: 8, example: '7123456' },
  { code: 'EE', name: 'Estonia', dialCode: '+372', minLength: 7, maxLength: 8, example: '5123456' },
  { code: 'SZ', name: 'Eswatini', dialCode: '+268', minLength: 7, maxLength: 8, example: '76123456' },
  { code: 'ET', name: 'Ethiopia', dialCode: '+251', minLength: 9, maxLength: 10, example: '911234567' },
  { code: 'FK', name: 'Falkland Islands', dialCode: '+500', minLength: 5, maxLength: 6, example: '12345' },
  { code: 'FO', name: 'Faroe Islands', dialCode: '+298', minLength: 6, maxLength: 7, example: '212345' },
  { code: 'FJ', name: 'Fiji', dialCode: '+679', minLength: 7, maxLength: 8, example: '7012345' },
  { code: 'FI', name: 'Finland', dialCode: '+358', minLength: 9, maxLength: 10, example: '401234567' },
  { code: 'FR', name: 'France', dialCode: '+33', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'GF', name: 'French Guiana', dialCode: '+594', minLength: 9, maxLength: 10, example: '694123456' },
  { code: 'PF', name: 'French Polynesia', dialCode: '+689', minLength: 6, maxLength: 8, example: '401234' },
  { code: 'GA', name: 'Gabon', dialCode: '+241', minLength: 7, maxLength: 8, example: '06012345' },
  { code: 'GM', name: 'Gambia', dialCode: '+220', minLength: 7, maxLength: 8, example: '3012345' },
  { code: 'GE', name: 'Georgia', dialCode: '+995', minLength: 9, maxLength: 10, example: '555123456' },
  { code: 'DE', name: 'Germany', dialCode: '+49', minLength: 10, maxLength: 11, example: '15123456789' },
  { code: 'GH', name: 'Ghana', dialCode: '+233', minLength: 9, maxLength: 10, example: '241234567' },
  { code: 'GI', name: 'Gibraltar', dialCode: '+350', minLength: 8, maxLength: 9, example: '57123456' },
  { code: 'GR', name: 'Greece', dialCode: '+30', minLength: 10, maxLength: 11, example: '6901234567' },
  { code: 'GL', name: 'Greenland', dialCode: '+299', minLength: 6, maxLength: 7, example: '221234' },
  { code: 'GD', name: 'Grenada', dialCode: '+1', minLength: 7, maxLength: 10, example: '4731234567' },
  { code: 'GP', name: 'Guadeloupe', dialCode: '+590', minLength: 9, maxLength: 10, example: '690123456' },
  { code: 'GU', name: 'Guam', dialCode: '+1', minLength: 7, maxLength: 10, example: '6711234567' },
  { code: 'GT', name: 'Guatemala', dialCode: '+502', minLength: 8, maxLength: 9, example: '51234567' },
  { code: 'GG', name: 'Guernsey', dialCode: '+44', minLength: 10, maxLength: 10, example: '7712345678' },
  { code: 'GN', name: 'Guinea', dialCode: '+224', minLength: 8, maxLength: 9, example: '62012345' },
  { code: 'GW', name: 'Guinea-Bissau', dialCode: '+245', minLength: 7, maxLength: 8, example: '9551234' },
  { code: 'GY', name: 'Guyana', dialCode: '+592', minLength: 7, maxLength: 8, example: '6091234' },
  { code: 'HT', name: 'Haiti', dialCode: '+509', minLength: 8, maxLength: 9, example: '34123456' },
  { code: 'VA', name: 'Vatican City', dialCode: '+39', minLength: 9, maxLength: 10, example: '066987654' },
  { code: 'HN', name: 'Honduras', dialCode: '+504', minLength: 7, maxLength: 8, example: '95123456' },
  { code: 'HK', name: 'Hong Kong', dialCode: '+852', minLength: 8, maxLength: 9, example: '51234567' },
  { code: 'HU', name: 'Hungary', dialCode: '+36', minLength: 9, maxLength: 10, example: '201234567' },
  { code: 'IS', name: 'Iceland', dialCode: '+354', minLength: 7, maxLength: 8, example: '6123456' },
  { code: 'IN', name: 'India', dialCode: '+91', minLength: 10, maxLength: 10, example: '9876543210' },
  { code: 'ID', name: 'Indonesia', dialCode: '+62', minLength: 9, maxLength: 11, example: '81234567890' },
  { code: 'IR', name: 'Iran', dialCode: '+98', minLength: 10, maxLength: 11, example: '9123456789' },
  { code: 'IQ', name: 'Iraq', dialCode: '+964', minLength: 8, maxLength: 10, example: '770123456' },
  { code: 'IE', name: 'Ireland', dialCode: '+353', minLength: 9, maxLength: 10, example: '851234567' },
  { code: 'IM', name: 'Isle of Man', dialCode: '+44', minLength: 10, maxLength: 10, example: '7712345678' },
  { code: 'IL', name: 'Israel', dialCode: '+972', minLength: 9, maxLength: 10, example: '501234567' },
  { code: 'IT', name: 'Italy', dialCode: '+39', minLength: 9, maxLength: 10, example: '3212345678' },
  { code: 'JM', name: 'Jamaica', dialCode: '+1', minLength: 7, maxLength: 10, example: '8761234567' },
  { code: 'JP', name: 'Japan', dialCode: '+81', minLength: 10, maxLength: 11, example: '9012345678' },
  { code: 'JE', name: 'Jersey', dialCode: '+44', minLength: 10, maxLength: 10, example: '7712345678' },
  { code: 'JO', name: 'Jordan', dialCode: '+962', minLength: 8, maxLength: 9, example: '790123456' },
  { code: 'KZ', name: 'Kazakhstan', dialCode: '+7', minLength: 10, maxLength: 11, example: '7012345678' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'KI', name: 'Kiribati', dialCode: '+686', minLength: 5, maxLength: 7, example: '21034' },
  { code: 'KP', name: 'North Korea', dialCode: '+850', minLength: 8, maxLength: 10, example: '191234567' },
  { code: 'KR', name: 'South Korea', dialCode: '+82', minLength: 9, maxLength: 10, example: '1012345678' },
  { code: 'KW', name: 'Kuwait', dialCode: '+965', minLength: 7, maxLength: 8, example: '50012345' },
  { code: 'KG', name: 'Kyrgyzstan', dialCode: '+996', minLength: 9, maxLength: 10, example: '700123456' },
  { code: 'LA', name: 'Laos', dialCode: '+856', minLength: 8, maxLength: 9, example: '20212345' },
  { code: 'LV', name: 'Latvia', dialCode: '+371', minLength: 8, maxLength: 9, example: '21234567' },
  { code: 'LB', name: 'Lebanon', dialCode: '+961', minLength: 7, maxLength: 8, example: '70123456' },
  { code: 'LS', name: 'Lesotho', dialCode: '+266', minLength: 8, maxLength: 9, example: '50123456' },
  { code: 'LR', name: 'Liberia', dialCode: '+231', minLength: 7, maxLength: 8, example: '77012345' },
  { code: 'LY', name: 'Libya', dialCode: '+218', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'LI', name: 'Liechtenstein', dialCode: '+423', minLength: 7, maxLength: 9, example: '6612345' },
  { code: 'LT', name: 'Lithuania', dialCode: '+370', minLength: 8, maxLength: 9, example: '61234567' },
  { code: 'LU', name: 'Luxembourg', dialCode: '+352', minLength: 9, maxLength: 10, example: '621234567' },
  { code: 'MO', name: 'Macao', dialCode: '+853', minLength: 8, maxLength: 9, example: '66123456' },
  { code: 'MK', name: 'North Macedonia', dialCode: '+389', minLength: 8, maxLength: 9, example: '70123456' },
  { code: 'MG', name: 'Madagascar', dialCode: '+261', minLength: 9, maxLength: 10, example: '320123456' },
  { code: 'MW', name: 'Malawi', dialCode: '+265', minLength: 7, maxLength: 8, example: '99123456' },
  { code: 'MY', name: 'Malaysia', dialCode: '+60', minLength: 9, maxLength: 10, example: '123456789' },
  { code: 'MV', name: 'Maldives', dialCode: '+960', minLength: 7, maxLength: 8, example: '7712345' },
  { code: 'ML', name: 'Mali', dialCode: '+223', minLength: 8, maxLength: 9, example: '70012345' },
  { code: 'MT', name: 'Malta', dialCode: '+356', minLength: 8, maxLength: 9, example: '79812345' },
  { code: 'MH', name: 'Marshall Islands', dialCode: '+692', minLength: 7, maxLength: 8, example: '4561234' },
  { code: 'MQ', name: 'Martinique', dialCode: '+596', minLength: 9, maxLength: 10, example: '696123456' },
  { code: 'MR', name: 'Mauritania', dialCode: '+222', minLength: 8, maxLength: 9, example: '22123456' },
  { code: 'MU', name: 'Mauritius', dialCode: '+230', minLength: 8, maxLength: 9, example: '52512345' },
  { code: 'MX', name: 'Mexico', dialCode: '+52', minLength: 10, maxLength: 10, example: '5512345678' },
  { code: 'FM', name: 'Micronesia', dialCode: '+691', minLength: 7, maxLength: 8, example: '3501234' },
  { code: 'MD', name: 'Moldova', dialCode: '+373', minLength: 8, maxLength: 9, example: '68123456' },
  { code: 'MC', name: 'Monaco', dialCode: '+377', minLength: 8, maxLength: 9, example: '61234567' },
  { code: 'MN', name: 'Mongolia', dialCode: '+976', minLength: 8, maxLength: 9, example: '99123456' },
  { code: 'ME', name: 'Montenegro', dialCode: '+382', minLength: 8, maxLength: 9, example: '68123456' },
  { code: 'MS', name: 'Montserrat', dialCode: '+1', minLength: 7, maxLength: 10, example: '6641234567' },
  { code: 'MA', name: 'Morocco', dialCode: '+212', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'MZ', name: 'Mozambique', dialCode: '+258', minLength: 9, maxLength: 10, example: '821234567' },
  { code: 'MM', name: 'Myanmar', dialCode: '+95', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'NA', name: 'Namibia', dialCode: '+264', minLength: 9, maxLength: 10, example: '811234567' },
  { code: 'NR', name: 'Nauru', dialCode: '+674', minLength: 7, maxLength: 8, example: '5551234' },
  { code: 'NP', name: 'Nepal', dialCode: '+977', minLength: 10, maxLength: 11, example: '9841234567' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'NC', name: 'New Caledonia', dialCode: '+687', minLength: 6, maxLength: 7, example: '281234' },
  { code: 'NZ', name: 'New Zealand', dialCode: '+64', minLength: 9, maxLength: 10, example: '211234567' },
  { code: 'NI', name: 'Nicaragua', dialCode: '+505', minLength: 8, maxLength: 9, example: '81234567' },
  { code: 'NE', name: 'Niger', dialCode: '+227', minLength: 8, maxLength: 9, example: '93123456' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234', minLength: 10, maxLength: 11, example: '8023456789' },
  { code: 'NU', name: 'Niue', dialCode: '+683', minLength: 4, maxLength: 5, example: '1234' },
  { code: 'NF', name: 'Norfolk Island', dialCode: '+672', minLength: 6, maxLength: 8, example: '312345' },
  { code: 'MP', name: 'Northern Mariana Islands', dialCode: '+1', minLength: 7, maxLength: 10, example: '6701234567' },
  { code: 'NO', name: 'Norway', dialCode: '+47', minLength: 8, maxLength: 9, example: '41234567' },
  { code: 'OM', name: 'Oman', dialCode: '+968', minLength: 8, maxLength: 9, example: '71234567' },
  { code: 'PK', name: 'Pakistan', dialCode: '+92', minLength: 10, maxLength: 11, example: '3012345678' },
  { code: 'PW', name: 'Palau', dialCode: '+680', minLength: 7, maxLength: 8, example: '7791234' },
  { code: 'PS', name: 'Palestine', dialCode: '+970', minLength: 9, maxLength: 10, example: '599123456' },
  { code: 'PA', name: 'Panama', dialCode: '+507', minLength: 7, maxLength: 8, example: '61234567' },
  { code: 'PG', name: 'Papua New Guinea', dialCode: '+675', minLength: 7, maxLength: 8, example: '7012345' },
  { code: 'PY', name: 'Paraguay', dialCode: '+595', minLength: 9, maxLength: 10, example: '971234567' },
  { code: 'PE', name: 'Peru', dialCode: '+51', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'PH', name: 'Philippines', dialCode: '+63', minLength: 10, maxLength: 11, example: '9123456789' },
  { code: 'PL', name: 'Poland', dialCode: '+48', minLength: 9, maxLength: 10, example: '512345678' },
  { code: 'PT', name: 'Portugal', dialCode: '+351', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'PR', name: 'Puerto Rico', dialCode: '+1', minLength: 10, maxLength: 10, example: '7871234567' },
  { code: 'QA', name: 'Qatar', dialCode: '+974', minLength: 7, maxLength: 8, example: '33123456' },
  { code: 'RO', name: 'Romania', dialCode: '+40', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'RU', name: 'Russia', dialCode: '+7', minLength: 10, maxLength: 11, example: '9112345678' },
  { code: 'RW', name: 'Rwanda', dialCode: '+250', minLength: 9, maxLength: 10, example: '788123456' },
  { code: 'BL', name: 'Saint Barthélemy', dialCode: '+590', minLength: 9, maxLength: 10, example: '690123456' },
  { code: 'SH', name: 'Saint Helena', dialCode: '+290', minLength: 4, maxLength: 5, example: '1234' },
  { code: 'KN', name: 'Saint Kitts and Nevis', dialCode: '+1', minLength: 7, maxLength: 10, example: '8691234567' },
  { code: 'LC', name: 'Saint Lucia', dialCode: '+1', minLength: 7, maxLength: 10, example: '7581234567' },
  { code: 'MF', name: 'Saint Martin', dialCode: '+590', minLength: 9, maxLength: 10, example: '690123456' },
  { code: 'PM', name: 'Saint Pierre and Miquelon', dialCode: '+508', minLength: 6, maxLength: 7, example: '551234' },
  { code: 'VC', name: 'Saint Vincent and the Grenadines', dialCode: '+1', minLength: 7, maxLength: 10, example: '7841234567' },
  { code: 'WS', name: 'Samoa', dialCode: '+685', minLength: 7, maxLength: 8, example: '7212345' },
  { code: 'SM', name: 'San Marino', dialCode: '+378', minLength: 8, maxLength: 9, example: '66912345' },
  { code: 'ST', name: 'Sao Tome and Principe', dialCode: '+239', minLength: 7, maxLength: 8, example: '9812345' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', minLength: 9, maxLength: 10, example: '512345678' },
  { code: 'SN', name: 'Senegal', dialCode: '+221', minLength: 9, maxLength: 10, example: '771234567' },
  { code: 'RS', name: 'Serbia', dialCode: '+381', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'SC', name: 'Seychelles', dialCode: '+248', minLength: 7, maxLength: 8, example: '2512345' },
  { code: 'SL', name: 'Sierra Leone', dialCode: '+232', minLength: 8, maxLength: 9, example: '76612345' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', minLength: 8, maxLength: 9, example: '81234567' },
  { code: 'SX', name: 'Sint Maarten', dialCode: '+1', minLength: 7, maxLength: 10, example: '7211234567' },
  { code: 'SK', name: 'Slovakia', dialCode: '+421', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'SI', name: 'Slovenia', dialCode: '+386', minLength: 9, maxLength: 10, example: '412345678' },
  { code: 'SB', name: 'Solomon Islands', dialCode: '+677', minLength: 7, maxLength: 8, example: '7412345' },
  { code: 'SO', name: 'Somalia', dialCode: '+252', minLength: 8, maxLength: 9, example: '61123456' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', minLength: 9, maxLength: 10, example: '711234567' },
  { code: 'GS', name: 'South Georgia and South Sandwich Islands', dialCode: '+500', minLength: 5, maxLength: 6, example: '12345' },
  { code: 'SS', name: 'South Sudan', dialCode: '+211', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'ES', name: 'Spain', dialCode: '+34', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'SD', name: 'Sudan', dialCode: '+249', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'SR', name: 'Suriname', dialCode: '+597', minLength: 7, maxLength: 8, example: '7412345' },
  { code: 'SE', name: 'Sweden', dialCode: '+46', minLength: 9, maxLength: 10, example: '701234567' },
  { code: 'CH', name: 'Switzerland', dialCode: '+41', minLength: 9, maxLength: 10, example: '781234567' },
  { code: 'SY', name: 'Syria', dialCode: '+963', minLength: 7, maxLength: 9, example: '944123456' },
  { code: 'TW', name: 'Taiwan', dialCode: '+886', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'TJ', name: 'Tajikistan', dialCode: '+992', minLength: 9, maxLength: 10, example: '917123456' },
  { code: 'TZ', name: 'Tanzania', dialCode: '+255', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'TH', name: 'Thailand', dialCode: '+66', minLength: 9, maxLength: 10, example: '812345678' },
  { code: 'TL', name: 'Timor-Leste', dialCode: '+670', minLength: 7, maxLength: 8, example: '7723456' },
  { code: 'TG', name: 'Togo', dialCode: '+228', minLength: 8, maxLength: 9, example: '90123456' },
  { code: 'TK', name: 'Tokelau', dialCode: '+690', minLength: 5, maxLength: 6, example: '21234' },
  { code: 'TO', name: 'Tonga', dialCode: '+676', minLength: 7, maxLength: 8, example: '7712345' },
  { code: 'TT', name: 'Trinidad and Tobago', dialCode: '+1', minLength: 7, maxLength: 10, example: '8681234567' },
  { code: 'TN', name: 'Tunisia', dialCode: '+216', minLength: 8, maxLength: 9, example: '20123456' },
  { code: 'TR', name: 'Turkey', dialCode: '+90', minLength: 10, maxLength: 11, example: '5123456789' },
  { code: 'TM', name: 'Turkmenistan', dialCode: '+993', minLength: 8, maxLength: 9, example: '66123456' },
  { code: 'TC', name: 'Turks and Caicos Islands', dialCode: '+1', minLength: 7, maxLength: 10, example: '6491234567' },
  { code: 'TV', name: 'Tuvalu', dialCode: '+688', minLength: 5, maxLength: 6, example: '20123' },
  { code: 'UG', name: 'Uganda', dialCode: '+256', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'UA', name: 'Ukraine', dialCode: '+380', minLength: 9, maxLength: 10, example: '501234567' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', minLength: 8, maxLength: 9, example: '501234567' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', minLength: 10, maxLength: 10, example: '7700123456' },
  { code: 'US', name: 'United States', dialCode: '+1', minLength: 10, maxLength: 10, example: '5551234567' },
  { code: 'UY', name: 'Uruguay', dialCode: '+598', minLength: 8, maxLength: 9, example: '94234567' },
  { code: 'UZ', name: 'Uzbekistan', dialCode: '+998', minLength: 9, maxLength: 10, example: '901234567' },
  { code: 'VU', name: 'Vanuatu', dialCode: '+678', minLength: 7, maxLength: 8, example: '7712345' },
  { code: 'VE', name: 'Venezuela', dialCode: '+58', minLength: 10, maxLength: 11, example: '4123456789' },
  { code: 'VN', name: 'Vietnam', dialCode: '+84', minLength: 9, maxLength: 10, example: '912345678' },
  { code: 'VG', name: 'British Virgin Islands', dialCode: '+1', minLength: 7, maxLength: 10, example: '2841234567' },
  { code: 'VI', name: 'United States Virgin Islands', dialCode: '+1', minLength: 10, maxLength: 10, example: '3401234567' },
  { code: 'WF', name: 'Wallis and Futuna', dialCode: '+681', minLength: 6, maxLength: 7, example: '401234' },
  { code: 'EH', name: 'Western Sahara', dialCode: '+212', minLength: 9, maxLength: 10, example: '612345678' },
  { code: 'YE', name: 'Yemen', dialCode: '+967', minLength: 7, maxLength: 8, example: '71234567' },
  { code: 'ZM', name: 'Zambia', dialCode: '+260', minLength: 9, maxLength: 10, example: '955123456' },
  { code: 'ZW', name: 'Zimbabwe', dialCode: '+263', minLength: 9, maxLength: 10, example: '712345678' },
  { code: 'XK', name: 'Kosovo', dialCode: '+383', minLength: 8, maxLength: 9, example: '44123456' },
  { code: 'CW', name: 'Curaçao', dialCode: '+599', minLength: 7, maxLength: 8, example: '9512345' },
  { code: 'BQ', name: 'Bonaire, Sint Eustatius and Saba', dialCode: '+599', minLength: 7, maxLength: 8, example: '9512345' }
];
const countryProfiles = Object.fromEntries(countryCatalog.map((country) => [country.code, country]));

function populateCountrySelect() {
  const countrySelect = document.getElementById('country-code');
  if (!countrySelect) return;
  countrySelect.innerHTML = countryCatalog.map((country) => `<option value="${country.code}" ${country.code === 'IN' ? 'selected' : ''}>${country.name} (${country.dialCode})</option>`).join('');
  if (!countrySelect.value) countrySelect.value = 'IN';
}

function getCurrentCountryProfile() {
  const countryCode = document.getElementById('country-code')?.value || 'IN';
  return countryProfiles[countryCode] || countryProfiles.IN;
}

const filledCart = (() => {
  try {
    const savedCart = JSON.parse(localStorage.getItem('regnant-cart') || '[]');
    if (Array.isArray(savedCart) && savedCart.length) return savedCart;
  } catch (error) {
    console.warn('Could not read cart from this browser.', error);
  }
  return [
    { name: 'Signature Shine Wax', price: 50, quantity: 1 },
    { name: 'Luxury Sedan Package', price: 780, quantity: 1 }
  ];
})();

let keyPair = null;

function formatCurrency(value) {
  return `₹${Number(value).toFixed(2)}`;
}

function updateCountryFormatting() {
  const profile = getCurrentCountryProfile();
  const mobileInput = document.getElementById('mobile-number');
  const hint = document.getElementById('country-hint');
  const deliveryCountryInput = document.getElementById('delivery-country');

  if (!mobileInput) return;

  const digitsOnly = mobileInput.value.replace(/\D/g, '').slice(0, profile.maxLength);
  mobileInput.placeholder = `${profile.dialCode} ${profile.example}`;
  mobileInput.value = digitsOnly;
  mobileInput.setAttribute('inputmode', 'numeric');
  mobileInput.setAttribute('maxlength', String(profile.maxLength));
  hint.textContent = `Use international formatting for ${profile.name}: ${profile.dialCode} and ${profile.minLength}-${profile.maxLength} digits.`;

  if (deliveryCountryInput) {
    deliveryCountryInput.value = profile.name;
  }
}

function validateForm() {
  const email = document.getElementById('email-id').value.trim();
  const mobile = document.getElementById('mobile-number').value.trim();
  const profile = getCurrentCountryProfile();
  const digits = mobile.replace(/\D/g, '');
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const mobileOk = digits.length >= profile.minLength && digits.length <= profile.maxLength;
  return { emailOk, mobileOk, profile, countryCode: profile.code };
}

function renderSummary() {
  const giftWrap = document.getElementById('gift-wrap').checked;
  const pricing = window.calculateSecurePricing(filledCart, document.getElementById('country-code').value, giftWrap);
  const summaryItems = document.getElementById('summary-items');
  summaryItems.innerHTML = filledCart.map((item) => `<li>${item.name} × ${item.quantity} — ${formatCurrency(item.price * item.quantity)}</li>`).join('');
  document.getElementById('base-total').textContent = formatCurrency(pricing.baseTotal);
  document.getElementById('tax-total').textContent = formatCurrency(pricing.cgst || pricing.taxAmount || 0);
  document.getElementById('state-tax-total').textContent = formatCurrency(pricing.sgst || pricing.stateTax || 0);
  document.getElementById('gift-wrap-total').textContent = formatCurrency(pricing.giftWrapFee);
  document.getElementById('final-total').textContent = formatCurrency(pricing.finalTotal);
}

async function createEncryptionKeyPair() {
  if (keyPair) return keyPair;
  keyPair = await window.crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  return keyPair;
}

function encodeBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeBase64(encoded) {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function encryptPayload(payload) {
  const pair = await createEncryptionKeyPair();
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await window.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pair.publicKey, encoded);
  return encodeBase64(encryptedBuffer);
}

function switchPaymentPanel(method) {
  document.querySelectorAll('.payment-option').forEach((button) => button.classList.toggle('active', button.dataset.method === method));
  document.querySelectorAll('.payment-panel').forEach((panel) => panel.classList.toggle('active', panel.id === `panel-${method}`));
}

async function submitCheckout(event) {
  event.preventDefault();
  const status = document.getElementById('form-status');
  const validation = validateForm();
  const country = document.getElementById('country-code').value;

  if (!validation.emailOk || !validation.mobileOk) {
    status.textContent = 'Please fix the email and mobile number formats before placing the order.';
    return;
  }

  const payload = {
    signIn: {
      email: document.getElementById('email-id').value.trim(),
      rawPhoneNumber: document.getElementById('mobile-number').value.trim(),
      countryCode: country
    },
    delivery: {
      fullName: document.getElementById('full-name').value.trim(),
      address: document.getElementById('address').value.trim(),
      postalCode: document.getElementById('postal-code').value.trim(),
      city: document.getElementById('city').value.trim(),
      deliveryCountry: document.getElementById('delivery-country').value.trim(),
      deliveryPhone: document.getElementById('delivery-phone').value.trim()
    },
    preferences: {
      giftWrap: document.getElementById('gift-wrap').checked,
      securityPin: document.getElementById('security-pin').checked
    },
    payment: {
      method: document.querySelector('.payment-option.active')?.dataset.method || 'cod',
      upiVpa: document.getElementById('upi-vpa').value.trim(),
      cardholderName: document.getElementById('cardholder-name').value.trim(),
      cardNumber: document.getElementById('card-number').value.trim(),
      expiry: document.getElementById('expiry').value.trim(),
      cvv: document.getElementById('cvv').value.trim()
    },
    cart: filledCart,
    pricing: window.calculateSecurePricing(filledCart, country, document.getElementById('gift-wrap').checked)
  };

  try {
    const ciphertext = await encryptPayload(payload);
    const orderId = `REG-${Date.now()}`;
    const preview = {
      orderId,
      country,
      ciphertext,
      paymentMethod: payload.payment.method,
      finalPayable: payload.pricing.finalTotal
    };

    document.getElementById('ciphertext-preview').textContent = JSON.stringify(preview, null, 2);
    status.textContent = `Secure checkout package prepared for order ${orderId}. The encrypted payload is ready for server-side decryption.`;
  } catch (error) {
    console.error('Could not prepare secure checkout package', error);
    status.textContent = 'Secure checkout could not be prepared. Please try again.';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  populateCountrySelect();
  updateCountryFormatting();
  renderSummary();
  try {
    await createEncryptionKeyPair();
  } catch (error) {
    console.error('Could not initialize secure checkout', error);
    const status = document.getElementById('form-status');
    if (status) status.textContent = 'Secure checkout is unavailable. Please try again.';
  }

  document.getElementById('country-code').addEventListener('change', updateCountryFormatting);
  document.getElementById('mobile-number').addEventListener('input', updateCountryFormatting);
  document.getElementById('gift-wrap').addEventListener('change', renderSummary);
  document.getElementById('security-pin').addEventListener('change', renderSummary);
  document.getElementById('country-code').addEventListener('change', renderSummary);
  document.querySelectorAll('.payment-option').forEach((button) => {
    button.addEventListener('click', () => switchPaymentPanel(button.dataset.method));
  });
  document.getElementById('checkout-form').addEventListener('submit', submitCheckout);
  document.getElementById('checkout-form').addEventListener('input', renderSummary);
});
