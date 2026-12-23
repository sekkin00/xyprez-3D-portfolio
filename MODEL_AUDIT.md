# M0 model audit

**Stopped for review.** None of the 11 hotspot names in PRD section 4 match exactly. Each has one counterpart that differs only in capitalization. A case-sensitive lookup using the PRD names would miss every hotspot.

| Required by PRD | Found in `public/models/room.glb` |
| --- | --- |
| `HS_Monitor_right` | `HS_monitor_right` |
| `HS_Monitor_left` | `HS_monitor_left` |
| `HS_Cork_Board` | `HS_cork_Board` |
| `HS_Book` | `HS_book` |
| `HS_Picture_Frame` | `HS_picture_frame` |
| `HS_Printer` | `HS_printer` |
| `HS_Github_logo` | `HS_github_logo` |
| `HS_Discord_logo` | `HS_discord_logo` |
| `HS_Sign_About_button` | `HS_sign_about_button` |
| `HS_Sign_Projects_button` | `HS_sign_projects_button` |
| `HS_Sign_Contact_Button` | `HS_sign_contact_button` |

## Scene measurements

| Property | Result |
| --- | --- |
| File size | 9,932,220 bytes (9.47 MiB) |
| Scene | `Scene`, 200 nodes, 195 mesh instances, 182 distinct meshes |
| Triangles | 419,717 in the scene, including repeated instances. The 182 mesh definitions contain 369,151 triangles. |
| Animation clips | None |
| Water | Node `water`, mesh `Plane.014`, material `WATER` (index 4) |
| Water material | Opaque and double-sided, black base color, white emission, no texture |
| Water shadow | Separate node `water_shadow` with material `WATER.001` |

### World-space bounding box

The bounds include every indexed vertex in the default scene after applying the node and parent transforms. The `BACKGROUND` object sets the horizontal limits, so the box covers more than the room and sign.

| Measure | X | Y | Z |
| --- | ---: | ---: | ---: |
| Minimum | -25.505499 | -0.019494 | -24.944201 |
| Maximum | 24.371422 | 13.921245 | 24.932721 |
| Size | 49.876922 | 13.940739 | 49.876922 |

## All 200 object names

The left column is the zero-based glTF node index. Names preserve the spelling and capitalization in the file.

```text
  0  Cube.085
  1  Plane.037
  2  Cylinder.004
  3  BézierCurve
  4  BézierCurve.001
  5  BézierCurve.004
  6  BACKGROUND
  7  Sphere.002
  8  water
  9  water_shadow
 10  seabed_texture
 11  HS_sign_contact_button
 12  CONTACT(TEXT)
 13  PROJECT(TEXT)
 14  ABOUT(TEXT)
 15  HS_picture_frame
 16  HS_sign_projects_button
 17  HS_sign_about_button
 18  Cube.004
 19  Cube
 20  Cube.003
 21  window frame
 22  Cylinder.021
 23  Cylinder.022
 24  Sphere
 25  Cylinder.020
 26  Cube.026
 27  HS_discord_logo
 28  Cube.029
 29  Plane
 30  Cylinder.030
 31  Sphere.003
 32  Sphere.004
 33  Cylinder.031
 34  Sphere.005
 35  Sphere.006
 36  flowerpot
 37  flowers
 38  hanggingplantpot
 39  Cylinder.033
 40  NurbsPath
 41  Cylinder.032
 42  NurbsPath.001
 43  Cylinder.034
 44  NurbsPath.002
 45  Cylinder.035
 46  NurbsPath.003
 47  flowers.001
 48  flowers.002
 49  Cube.031
 50  Cube.032
 51  Cube.056
 52  Cylinder.023
 53  HS_cork_Board
 54  Cube.025
 55  Cube.057
 56  Cube.055
 57  Cube.079
 58  Cube.080
 59  Cube.082
 60  Cube.083
 61  Cube.084
 62  Cylinder
 63  Torus.001
 64  Torus.008
 65  Plane.006
 66  Plane.010
 67  Text.001
 68  Plane.015
 69  Plane.016
 70  Plane.017
 71  HS_monitor_left
 72  HS_monitor_right
 73  Plane.023
 74  Cylinder.003
 75  Cylinder.012
 76  Cylinder.013
 77  Cube.037
 78  Cube.038
 79  Cube.039
 80  Cube.040
 81  Cube.041
 82  Cube.042
 83  Cube.043
 84  Cube.044
 85  Cube.045
 86  Cube.046
 87  Cube.047
 88  Cube.048
 89  Cube.049
 90  Cube.050
 91  Cube.051
 92  Cube.052
 93  Cube.053
 94  Cube.054
 95  Circle.001
 96  Cylinder.005
 97  Cylinder.010
 98  Cube.008
 99  Cylinder.025
100  Plane.001
101  Plane.002
102  Plane.003
103  Plane.004
104  Plane.005
105  Cylinder.001
106  Cylinder.002
107  Cylinder.011
108  Cylinder.015
109  Cylinder.016
110  Cylinder.017
111  Cylinder.018
112  Cube.001
113  Cube.002
114  Cube.005
115  HS_book
116  HS_printer
117  Cube.013
118  Cube.014
119  Cube.015
120  Cube.016
121  Cube.017
122  BézierCurve.002
123  BézierCurve.003
124  Cylinder.026
125  Cylinder.027
126  Cylinder.028
127  Cylinder.029
128  Plane.014
129  Cube.036
130  Cube.035
131  Cube.034
132  Cube.033
133  Cube.021
134  Cube.022
135  Cube.023
136  Cube.024
137  Cube.030
138  Cube.009
139  Cube.020
140  Sphere.001
141  HS_github_logo
142  Cube.062
143  Cube.064
144  Cube.065
145  Cube.067
146  Cube.068
147  Cube.069
148  Cube.070
149  Cube.071
150  Cube.072
151  Cube.073
152  Cube.074
153  Cube.075
154  flowers.003
155  flowers.004
156  flowers.005
157  flowers.006
158  Circle
159  Circle.004
160  Cube.063
161  Cylinder.024
162  Plane.011
163  Plane.012
164  Plane.013
165  Plane.024
166  Plane.025
167  Plane.026
168  Plane.027
169  Plane.028
170  Plane.029
171  Plane.030
172  Cylinder.036
173  Plane.031
174  Plane.032
175  Plane.033
176  Plane.034
177  Plane.035
178  Plane.036
179  Plane.038
180  Plane.040
181  Cylinder.037
182  Plane.041
183  Plane.042
184  Plane.043
185  Plane.044
186  Plane.045
187  Icosphere
188  Icosphere.001
189  Icosphere.002
190  Icosphere.003
191  Icosphere.004
192  Icosphere.005
193  Icosphere.006
194  Icosphere.007
195  Cube.076
196  Cube.077
197  Cube.078
198  Cube.081
199  Cube.066
```

Source file SHA-256 `7dd43a3673c2366a86eecd008c69160bb894be8826e65c24eb5fed9cccf51098`
